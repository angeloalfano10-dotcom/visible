import { appendFile, mkdir } from "node:fs/promises";
import { after } from "next/server";
import { askStrategist } from "@/lib/audit/ai";
import { runAudit } from "@/lib/audit/checks";
import { normaliseUrl } from "@/lib/audit/fetch";
import { letter } from "@/lib/audit/letter";
import { canMail, mail } from "@/lib/mail";
import { allow, clientIp } from "@/lib/limit";

export const runtime = "nodejs";
export const maxDuration = 120;

/** The visitor saw three fixes. This sends us the whole audit of their site, ready for the reply. */
async function sendAudit(lead: { name: string; email: string; website: string }) {
  try {
    const url = normaliseUrl(lead.website);
    if (/^(www\.)?example\.com$/.test(url.hostname)) return;
    const { report, pages } = await runAudit(url, () => {});
    const ai = process.env.OPENROUTER_API_KEY && allow("ai:all", Number(process.env.AUDIT_DAILY_AI_LIMIT) || 200, 86_400_000)
      ? await askStrategist(report, pages, AbortSignal.timeout(80_000)).catch(() => undefined) : undefined;
    await mail({ subject: `Full audit for ${lead.name}: ${report.facts.host}, ${report.score}/100`, text: letter(report, ai), replyTo: lead.email });
  } catch (e) {
    console.error("[lead] full audit not sent:", e instanceof Error ? e.message : e);
  }
}
const field = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  // Hidden field that people never see. Bots fill it in.
  if (field(b.company_fax, 50)) return Response.json({ ok: true });
  const lead = {
    name: field(b.name, 120), email: field(b.email, 200), website: field(b.website, 300),
    message: field(b.message, 3000), score: typeof b.score === "number" ? b.score : null,
    fixes: Array.isArray(b.fixes) ? b.fixes.slice(0, 45).map((f) => field(f, 160)).filter(Boolean) : [], at: new Date().toISOString(),
  };
  if (!lead.name) return Response.json({ message: "Add your name.", field: "name" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return Response.json({ message: "Enter an email we can reply to.", field: "email" }, { status: 400 });
  if (!allow(`lead:${clientIp(req.headers)}`, 5, 10 * 60_000)) return Response.json({ message: "That is several messages in a row. Wait ten minutes and try again." }, { status: 429 });

  const hook = process.env.LEAD_WEBHOOK_URL;
  try {
    if (hook) {
      const r = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(10_000) });
      if (!r.ok) throw new Error(`webhook answered ${r.status}`);
    } else if (canMail()) {
      await mail({ subject: `New enquiry from ${lead.name}${lead.website ? `, ${lead.website}` : ""}`, replyTo: lead.email,
        text: [`Name: ${lead.name}`, `Email: ${lead.email}`, `Website: ${lead.website || "not given"}`, lead.score !== null && `Audit score: ${lead.score}/100`, "", lead.message || "No message.", lead.fixes.length && `\nFixes they picked:\n${lead.fixes.map((f) => `- ${f}`).join("\n")}`, "\nReply to this email to answer them."].filter((x) => x !== false && x !== 0).join("\n") });
      if (lead.website) after(() => sendAudit(lead));
    } else if (process.env.VERCEL) {
      throw new Error("RESEND_API_KEY and LEAD_EMAIL are not set, so there is nowhere to send leads");
    } else {
      await mkdir("data", { recursive: true });
      await appendFile("data/leads.jsonl", `${JSON.stringify(lead)}\n`);
    }
  } catch (e) {
    console.error("[lead] not delivered:", e instanceof Error ? e.message : e);
    return Response.json({ message: "Your message was not sent because of a fault on our side. Your text is still here. Please try again shortly." }, { status: 502 });
  }
  return Response.json({ ok: true });
}

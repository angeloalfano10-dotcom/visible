import { appendFile, mkdir } from "node:fs/promises";
import { allow, clientIp } from "@/lib/limit";

export const runtime = "nodejs";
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
    } else if (process.env.VERCEL) {
      throw new Error("LEAD_WEBHOOK_URL is not set, so there is nowhere to send leads");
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

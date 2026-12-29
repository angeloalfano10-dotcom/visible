import { askStrategist } from "@/lib/audit/ai";
import { runAudit } from "@/lib/audit/checks";
import { explainFailure, normaliseUrl } from "@/lib/audit/fetch";
import example from "@/lib/audit/example.json";
import { isOpen, lock } from "@/lib/audit/lock";
import type { AuditEvent } from "@/lib/audit/types";
import { allow, clientIp } from "@/lib/limit";

export const runtime = "nodejs";
export const maxDuration = 120;

const HEADERS = { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" };

/** Sends the saved report at about the pace of a real one. */
function playExample() {
  const encoder = new TextEncoder(), events = (example as unknown as AuditEvent[])[Symbol.iterator]();
  return new ReadableStream({
    async pull(controller) {
      let value: AuditEvent | null = null;
      while (!value) {
        const next = events.next();
        if (next.done) return controller.close();
        value = isOpen() ? next.value : lock(next.value);
      }
      const wait = value.type === "step" ? 350 : value.type === "ai" ? 2500 : 0;
      if (wait) await new Promise((r) => setTimeout(r, wait));
      controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
  });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { url?: unknown } | null;
  let url: URL;
  try {
    url = normaliseUrl(typeof body?.url === "string" ? body.url : "");
  } catch (e) {
    return Response.json({ message: explainFailure(e, "") }, { status: 400 });
  }
  // example.com plays a saved report: nothing is fetched, and the AI is never called.
  if (/^(www\.)?example\.com$/.test(url.hostname)) return new Response(playExample(), { headers: HEADERS });
  if (!allow(`audit:${clientIp(req.headers)}`, 6, 10 * 60_000))
    return Response.json({ message: "You have run several audits in a row. Wait ten minutes and try again." }, { status: 429 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let open = true;
      const emit = (full: AuditEvent) => {
        const e = isOpen() ? full : lock(full);
        if (open && e) try { controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); } catch { open = false; }
      };
      try {
        const { report, pages } = await runAudit(url, emit);
        emit({ type: "report", report });
        // Visitors do not see the strategy, so it is only written once they get in touch (see api/lead).
        if (!isOpen()) { /* nothing more to send */ }
        else if (!process.env.OPENROUTER_API_KEY) emit({ type: "ai-off", reason: "not-configured" });
        // One shared daily ceiling, so a burst of strangers cannot run up the AI bill.
        else if (!allow("ai:all", Number(process.env.AUDIT_DAILY_AI_LIMIT) || 200, 86_400_000)) emit({ type: "ai-off", reason: "failed" });
        else {
          emit({ type: "ai-start" });
          try {
            emit({ type: "ai", ai: await askStrategist(report, pages, AbortSignal.any([req.signal, AbortSignal.timeout(100_000)])) });
          } catch (e) {
            console.error("[audit] strategist failed:", e instanceof Error ? e.message : e);
            emit({ type: "ai-off", reason: "failed" });
          }
        }
      } catch (e) {
        emit({ type: "error", message: explainFailure(e, url.host) });
      }
      emit({ type: "done" });
      if (open) try { controller.close(); } catch { /* visitor left */ }
    },
  });
  return new Response(stream, { headers: HEADERS });
}

"use client";
import { PaperPlaneTilt } from "@phosphor-icons/react/dist/ssr/PaperPlaneTilt";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Glyph, Slats } from "./ui";

export function LeadForm({ website, score, fixes, label = "Send message" }: { website?: string; score?: number; fixes?: string[]; label?: string }) {
  const [state, set] = useState<"idle" | "busy" | "sent">("idle");
  const [err, setErr] = useState<{ message: string; field?: string; mailto?: string } | null>(null);
  const ref = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), [to, setTo] = useState("");
  // The form is much taller than the reply that takes its place, so on a phone the page would jump past it.
  useEffect(() => { if (state === "sent") { done.current!.scrollIntoView({ block: "center" }); done.current!.focus({ preventScroll: true }); } }, [state]);
  const wrong = (e: { message: string; field?: string; mailto?: string }) => { set("idle"); setErr(e); if (e.field) (ref.current!.elements.namedItem(e.field) as HTMLElement)?.focus(); };
  // If our side fails, the enquiry is not lost: the same words, ready to send from their own email.
  const draft = (d: Record<string, string>) => `mailto:${site.email}?subject=${encodeURIComponent(`Enquiry from ${d.name.trim()}`)}&body=${encodeURIComponent([d.website && `Website: ${d.website}`, d.message, d.name.trim()].filter(Boolean).join("\n\n"))}`;
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(ref.current!)) as Record<string, string>, email = data.email.trim();
    if (!data.name.trim()) return wrong({ message: "Add your name.", field: "name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return wrong({ message: "Enter an email we can reply to.", field: "email" });
    set("busy"); setErr(null);
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, score, fixes }) });
      const j = await r.json();
      if (!r.ok) return wrong(r.status >= 500 ? { ...j, mailto: draft(data) } : j);
      setTo(email); set("sent");
    } catch { wrong({ message: "Your message did not go through. Check your connection and try again.", mailto: draft(data) }); }
  };
  if (state === "sent") return <div className="sent" role="status" tabIndex={-1} ref={done}><Glyph kind="rise" live />Your message has been sent. We will reply to {to}.</div>;
  const bad = (f: string) => err?.field === f && <span className="e" role="alert">{err.message}</span>;
  return (
    <form className="form" ref={ref} onSubmit={send} onInput={() => err && setErr(null)} noValidate>
      {website ? <input type="hidden" name="website" value={website} /> : <label className="fld">Website<input name="website" inputMode="url" autoComplete="url" autoCapitalize="none" placeholder=" " /></label>}
      <div className="two">
        <label className="fld">Name<input name="name" autoComplete="name" placeholder=" " required aria-invalid={err?.field === "name"} />{bad("name")}</label>
        <label className="fld">Work email<input name="email" type="email" autoComplete="email" placeholder=" " required aria-invalid={err?.field === "email"} />{bad("email")}</label>
      </div>
      <label className="fld">{website ? "Anything we should know? (optional)" : "What should search bring you? (optional)"}<textarea name="message" placeholder="For example: more direct bookings from Germany" /></label>
      <input name="company_fax" tabIndex={-1} autoComplete="off" aria-hidden="true" className="vh" />
      <div><button className="btn mag" disabled={state === "busy"}><Slats />{state === "busy" ? "Sending" : label}<PaperPlaneTilt size={18} weight="bold" aria-hidden="true" /></button></div>
      {err && !err.field && <p className="fld" role="alert"><span className="e">{err.message}</span>{err.mailto && <a className="tlink" href={err.mailto}>Send it by email instead</a>}</p>}
      <p className="small">We answer by email, so there is no call to book. We use your details to reply to you, and for nothing else. <Link href="/privacy">Privacy</Link></p>
    </form>
  );
}

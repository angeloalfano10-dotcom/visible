"use client";
import { PaperPlaneTilt } from "@phosphor-icons/react/dist/ssr/PaperPlaneTilt";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Glyph, Slats } from "./ui";

export function LeadForm({ website, score, fixes, label = "Send message" }: { website?: string; score?: number; fixes?: string[]; label?: string }) {
  const [state, set] = useState<"idle" | "busy" | "sent">("idle");
  const [err, setErr] = useState<{ message: string; field?: string } | null>(null);
  const ref = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), [to, setTo] = useState("");
  // The form is much taller than the reply that takes its place, so on a phone the page would jump past it.
  useEffect(() => { if (state === "sent") { done.current!.scrollIntoView({ block: "center" }); done.current!.focus({ preventScroll: true }); } }, [state]);
  const wrong = (e: { message: string; field?: string }) => { set("idle"); setErr(e); if (e.field) (ref.current!.elements.namedItem(e.field) as HTMLElement)?.focus(); };
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(ref.current!)) as Record<string, string>, email = data.email.trim();
    if (!data.name.trim()) return wrong({ message: "Add your name.", field: "name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return wrong({ message: "Enter an email we can reply to.", field: "email" });
    set("busy"); setErr(null);
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, score, fixes }) });
      const j = await r.json();
      if (!r.ok) return wrong(j);
      setTo(email); set("sent");
    } catch { set("idle"); setErr({ message: "Your message did not go through. Check your connection and try again." }); }
  };
  if (state === "sent") return <div className="sent" role="status" tabIndex={-1} ref={done}><Glyph kind="rise" live />Your message has been sent. We will reply to {to}.</div>;
  const bad = (f: string) => err?.field === f && <span className="e" role="alert">{err.message}</span>;
  return (
    <form className="form" ref={ref} onSubmit={send} onInput={() => err && setErr(null)} noValidate>
      <div className="two">
        <label className="fld">Name<input name="name" autoComplete="name" placeholder=" " required aria-invalid={err?.field === "name"} />{bad("name")}</label>
        <label className="fld">Work email<input name="email" type="email" autoComplete="email" placeholder=" " required aria-invalid={err?.field === "email"} />{bad("email")}</label>
      </div>
      {website ? <input type="hidden" name="website" value={website} /> : <label className="fld">Website<input name="website" inputMode="url" autoComplete="url" autoCapitalize="none" placeholder=" " /></label>}
      <label className="fld">{website ? "Anything we should know?" : "What should search bring you?"}<textarea name="message" placeholder="For example: more direct bookings from Germany" /></label>
      <input name="company_fax" tabIndex={-1} autoComplete="off" aria-hidden="true" className="vh" />
      <div><button className="btn mag" disabled={state === "busy"}><Slats />{state === "busy" ? "Sending" : label}<PaperPlaneTilt size={18} weight="bold" aria-hidden="true" /></button></div>
      {err && !err.field && <p className="fld" role="alert"><span className="e">{err.message}</span></p>}
      <p className="small">We use your details to reply to you, and for nothing else. <Link href="/privacy">Privacy</Link></p>
    </form>
  );
}

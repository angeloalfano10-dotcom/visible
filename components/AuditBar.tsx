"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { type } from "./Typed";
import { Slats } from "./ui";

/** The address box. On the home page it starts the audit in place, elsewhere it goes there first. */
export function AuditBar({ busy, onRun, value }: { busy?: boolean; onRun?: (url: string) => void; value?: string }) {
  const id = useId(), router = useRouter();
  const [err, setErr] = useState("");
  const field = useRef<HTMLInputElement>(null);
  // The empty box types example addresses, until someone uses it.
  useEffect(() => { const f = field.current!; return type(f, ["yourcompany.com", "yourhotel.com", "yourshop.com", "yourclinic.com"], (s) => { f.placeholder = s; }, () => document.activeElement !== f && !f.value); }, [value]);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const url = String(new FormData(e.currentTarget).get("audit") ?? "").trim();
    if (!/^(https?:\/\/)?[^\s/]+\.[^\s/.]{2,}/i.test(url)) { setErr("Enter a web address, for example yourcompany.com."); e.currentTarget.querySelector("input")?.focus(); return; }
    setErr("");
    if (onRun) onRun(url);
    else if (document.getElementById("audit")) dispatchEvent(new CustomEvent("visible:audit", { detail: url }));
    else router.push(`/?audit=${encodeURIComponent(url)}#audit`);
  };
  return (
    <form className="ask" action="/" method="get" onSubmit={submit} noValidate>
      <div className="row">
        <label htmlFor={id}>Your website address</label>
        <input ref={field} id={id} name="audit" type="text" inputMode="url" enterKeyHint="go" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="yourcompany.com" key={value} defaultValue={value} aria-invalid={!!err} aria-describedby={`${id}e`} onInput={() => err && setErr("")} onFocus={(e) => (e.target.placeholder = "yourcompany.com")} />
        <button className="btn" disabled={busy}><Slats />{busy ? "Auditing" : "Get my free audit"}<ArrowRight size={18} weight="bold" aria-hidden="true" /></button>
      </div>
      <p className="err" id={`${id}e`} role="alert">{err}</p>
    </form>
  );
}

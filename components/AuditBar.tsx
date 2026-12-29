"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { field } from "@/lib/bars";
import { Slats } from "./ui";

/** The address box. On the home page it starts the audit in place, elsewhere it goes there first. */
export function AuditBar({ busy, onRun, value }: { busy?: boolean; onRun?: (url: string) => void; value?: string }) {
  const id = useId(), router = useRouter();
  const [err, setErr] = useState("");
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
        <input id={id} name="audit" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="yourcompany.com" key={value} defaultValue={value} aria-invalid={!!err} aria-describedby={`${id}e`} onFocus={() => (field.ping++)} onInput={(e) => { field.word = e.currentTarget.value.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0].slice(0, 28); if (err) setErr(""); }} />
        <button className="btn" disabled={busy}><Slats />{busy ? "Auditing" : "Get my free audit"}<ArrowRight size={18} weight="bold" aria-hidden="true" /></button>
      </div>
      <p className="err" id={`${id}e`} role="alert">{err}</p>
    </form>
  );
}

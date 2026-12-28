"use client";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";
import { field } from "@/lib/bars";
import { sectors } from "@/lib/content";
/** Pointing at a market sends a pulse out from Limassol on the map behind. */
export function SectorList() {
  return <ul>{sectors.map((s, i) => <li key={s.slug} data-in="" style={{ "--d": i } as React.CSSProperties}><Link href={`/industries/${s.slug}`} onPointerEnter={() => field.ping++} onFocus={() => field.ping++}><strong>{s.name}</strong><span>{s.short}</span><ArrowRight size={24} aria-hidden="true" /></Link></li>)}</ul>;
}

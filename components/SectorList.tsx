import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";
import { sectors } from "@/lib/content";
import { Slats } from "./ui";
export function SectorList() {
  return <ul>{sectors.map((s) => <li key={s.slug}><Link href={`/industries/${s.slug}`}><Slats /><strong>{s.name}</strong><span className="d">{s.short}</span><ArrowRight size={32} aria-hidden="true" /></Link></li>)}</ul>;
}

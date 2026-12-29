import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import type { Metadata } from "next";
import Link from "next/link";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { services as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "SEO and GEO Services in Cyprus", description = "Search services from Limassol: technical SEO, content, local SEO, GEO, digital PR, conversion and measurement. Take one, or all seven together.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/services" }, openGraph: { title, description, url: "/services" } };
const trail: [string, string][] = [["Home", "/"], ["Services", "/services"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/services", title, description, "CollectionPage"), breadcrumb("/services", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/services/${x.slug}`) })) }]} />
      <Inner word="services" shot={6} time="noon"><PageHead trail={trail} h1="Search services in Limassol and Cyprus" answer="Visible offers seven search services: technical SEO, content, local SEO, generative engine optimisation (GEO), digital PR, conversion and measurement. Most projects start with an audit, then use the two or three that will earn the most." />
      <section className="sec pg" ><div className="wrap"><ul className="idx">{items.map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`}><h2>{x.name}</h2><p>{x.line}</p><ArrowRight size={24} aria-hidden="true" /></Link></li>)}</ul></div></section>
      <EndAudit />
    </Inner></>
  );
}

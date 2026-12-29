import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import type { Metadata } from "next";
import Link from "next/link";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { sectors as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "SEO by Industry in Cyprus", description = "SEO and AI search for real estate, fintech and forex, shipping, hospitality and B2B SaaS companies in Cyprus. See where each should start.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/industries" }, openGraph: { title, description, url: "/industries" } };
const trail: [string, string][] = [["Home", "/"], ["Industries", "/industries"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/industries", title, description, "CollectionPage"), breadcrumb("/industries", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/industries/${x.slug}`) })) }]} />
      <Inner word="industries" shot={4} time="gold"><PageHead trail={trail} h1="Search work by industry" answer="Visible works in markets where each enquiry has a high value: real estate, regulated finance, shipping, hospitality and B2B software. Buyers in each one search differently, so each page explains where we would start." />
      <section className="sec pg" ><div className="wrap"><ul className="idx">{items.map((x) => <li key={x.slug}><Link href={`/industries/${x.slug}`}><h2>{x.name}</h2><p>{x.short}</p><ArrowRight size={24} aria-hidden="true" /></Link></li>)}</ul></div></section>
      <EndAudit />
    </Inner></>
  );
}

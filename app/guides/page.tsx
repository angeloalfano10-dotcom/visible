import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import type { Metadata } from "next";
import Link from "next/link";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { guides as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "SEO and GEO Guides", description = "Plain guides to SEO and AI search for companies in Cyprus: SEO vs GEO, how to get cited by ChatGPT, and how to choose an agency.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/guides" }, openGraph: { title, description, url: "/guides" } };
const trail: [string, string][] = [["Home", "/"], ["Guides", "/guides"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/guides", title, description, "CollectionPage"), breadcrumb("/guides", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/guides/${x.slug}`) })) }]} />
      <Inner word="guides" shot={2} time="night"><PageHead trail={trail} h1="Plain guides to search" answer="Short, sourced guides on how search works now. Each one opens with the answer, names its sources and shows when it was last updated." />
      <section className="sec pg" ><div className="wrap"><ul className="idx">{items.map((x) => <li key={x.slug}><Link href={`/guides/${x.slug}`}><h2>{x.h1}</h2><p>{x.description}</p><ArrowRight size={24} aria-hidden="true" /></Link></li>)}</ul></div></section>
      <EndAudit />
    </Inner></>
  );
}

import type { Metadata } from "next";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Tiles } from "@/components/Tiles";
import { sectors as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "SEO by Industry in Cyprus", description = "SEO and AI search for real estate, fintech and forex, shipping, hospitality and B2B SaaS companies in Cyprus. See where each should start.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/industries" }, openGraph: { title, description, url: "/industries" } };
const trail: [string, string][] = [["Home", "/"], ["Industries", "/industries"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/industries", title, description, "CollectionPage"), breadcrumb("/industries", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/industries/${x.slug}`) })) }]} />
      <Inner><PageHead asks={items.map((x) => x.asks[0])} trail={trail} h1="Search work by industry" answer="Buyers in every industry search differently. See what yours type, and where we would start." />
      <section className="work"><Tiles as="h2" items={items.map((x) => ({ href: `/industries/${x.slug}`, title: x.name, line: x.short, asks: x.asks }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

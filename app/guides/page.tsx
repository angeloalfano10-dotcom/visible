import type { Metadata } from "next";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Tiles } from "@/components/Tiles";
import { guides as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "SEO and GEO Guides", description = "Plain guides to SEO in Cyprus: what it costs, ranking on Google Maps, Greek, English and Russian pages, AI search and choosing an agency.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/guides" }, openGraph: { title, description, url: "/guides" } };
const trail: [string, string][] = [["Home", "/"], ["Guides", "/guides"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/guides", title, description, "CollectionPage"), breadcrumb("/guides", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/guides/${x.slug}`) })) }]} />
      <Inner><PageHead kind="how-to-get-cited-by-chatgpt" trail={trail} h1="Plain guides to search" answer="Short guides on how search works now. Each one opens with the answer." />
      <section className="work"><Tiles as="h2" items={items.map((x) => ({ href: `/guides/${x.slug}`, title: x.h1, kind: x.slug }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

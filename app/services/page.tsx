import type { Metadata } from "next";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Tiles } from "@/components/Tiles";
import { services as items } from "@/lib/content";
import { abs, breadcrumb, organization, webpage, website } from "@/lib/schema";
const title = "Technical, Local and AI Search Services", description = "Search services from Limassol: technical SEO, content, local SEO, GEO, digital PR, conversion and measurement. Take one, or all seven together.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/services" }, openGraph: { title, description, url: "/services" } };
const trail: [string, string][] = [["Home", "/"], ["Services", "/services"]];
export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/services", title, description, "CollectionPage"), breadcrumb("/services", trail), { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.h1, url: abs(`/services/${x.slug}`) })) }]} />
      <Inner><PageHead kind="technical-seo" trail={trail} h1="Search services in Limassol and Cyprus" answer="Seven services. Most companies need two or three. A free audit shows which." />
      <section className="work"><Tiles as="h2" items={items.map((x) => ({ href: `/services/${x.slug}`, title: x.name, line: x.line, kind: x.slug }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Lit, Pair, Six, Tiles } from "@/components/Tiles";
import { Faqs, Weight } from "@/components/ui";
import { bySlug, guides, sectors, services } from "@/lib/content";
import { abs, breadcrumb, faqPage, orgRef, organization, webpage, website } from "@/lib/schema";

type P = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = bySlug(services, (await params).slug)!, url = `/services/${s.slug}`;
  return { title: s.title, description: s.description, alternates: { canonical: url }, openGraph: { title: s.title, description: s.description, url } };
}
export default async function Page({ params }: P) {
  const s = bySlug(services, (await params).slug);
  if (!s) notFound();
  const path = `/services/${s.slug}`, trail: [string, string][] = [["Home", "/"], ["Services", "/services"], [s.name, path]];
  const inSectors = sectors.filter((x) => x.services.includes(s.slug)), reading = guides.filter((g) => g.links.includes(s.slug));
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage(path, s.title, s.description), breadcrumb(path, trail), faqPage(path, s.faqs), { "@type": "Service", "@id": `${abs(path)}#service`, name: s.name, serviceType: s.name, description: s.answer, url: abs(path), provider: orgRef, areaServed: { "@type": "Country", name: "Cyprus" }, mainEntityOfPage: { "@id": `${abs(path)}#webpage` } }]} />
      <Inner><PageHead kind={s.slug} trail={trail} h1={s.h1} answer={s.line} />
      <Lit>{s.answer}</Lit>
      <section className="work"><h2><Weight>What we do for you</Weight></h2><Six items={s.work} /></section>
      <Pair signs={s.signs} get={s.get} />
      <section className="faqs plain"><h2 className="h2"><Weight>Questions</Weight></h2><Faqs items={s.faqs} /></section>
      <section className="work"><h2><Weight>Goes well with</Weight></h2><Tiles items={[
        ...s.related.map((r) => bySlug(services, r)!).map((r) => ({ href: `/services/${r.slug}`, title: r.name, line: r.line, kind: r.slug })),
        ...inSectors.slice(0, 1).map((r) => ({ href: `/industries/${r.slug}`, title: r.name, line: r.short, asks: r.asks })),
        ...reading.slice(0, 1).map((r) => ({ href: `/guides/${r.slug}`, title: r.h1, kind: r.slug })),
      ].slice(0, 3)} /></section>
      <EndAudit />
    </Inner></>
  );
}

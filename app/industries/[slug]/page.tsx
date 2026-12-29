import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Ico } from "@/components/screens";
import { Lit, Six, Tiles } from "@/components/Tiles";
import { Faqs, Weight } from "@/components/ui";
import { bySlug, sectors, services } from "@/lib/content";
import { abs, breadcrumb, faqPage, orgRef, organization, webpage, website } from "@/lib/schema";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => sectors.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = bySlug(sectors, (await params).slug)!, url = `/industries/${s.slug}`;
  return { title: s.title, description: s.description, alternates: { canonical: url }, openGraph: { title: s.title, description: s.description, url } };
}
export default async function Page({ params }: P) {
  const s = bySlug(sectors, (await params).slug);
  if (!s) notFound();
  const path = `/industries/${s.slug}`, trail: [string, string][] = [["Home", "/"], ["Industries", "/industries"], [s.name, path]];
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage(path, s.title, s.description), breadcrumb(path, trail), faqPage(path, s.faqs), { "@type": "Service", "@id": `${abs(path)}#service`, name: s.h1, serviceType: "Search engine optimisation", audience: { "@type": "BusinessAudience", name: s.name }, description: s.answer, url: abs(path), provider: orgRef, areaServed: { "@type": "Country", name: "Cyprus" } }]} />
      <Inner><PageHead asks={s.asks} trail={trail} h1={s.h1} answer={s.short} />
      <Lit>{s.answer}</Lit>
      <section className="work"><h2><Weight>Where we would start</Weight></h2><Six items={s.focus} /></section>
      <section className="asked dark" data-tone="dark"><h2><Weight>What your buyers type</Weight></h2><ul>{s.asks.map((x, i) => <li key={x} data-in="" style={{ "--d": i * 2 } as React.CSSProperties}><Ico n="gFind" s={26} />{x}</li>)}</ul></section>
      <section className="faqs plain"><h2 className="h2"><Weight>Questions</Weight></h2><Faqs items={s.faqs} /></section>
      <section className="work"><h2><Weight>What helps most here</Weight></h2><Tiles items={s.services.map((r) => bySlug(services, r)!).map((r) => ({ href: `/services/${r.slug}`, title: r.name, line: r.line, kind: r.slug }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

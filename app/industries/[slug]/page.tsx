import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Faqs, Weight } from "@/components/ui";
import { bySlug, sectors, services } from "@/lib/content";
import { abs, breadcrumb, faqPage, orgRef, organization, webpage, website } from "@/lib/schema";

/** The word on the horizon. */
const WORD: Record<string, string> = { "real-estate": "homes", "fintech-forex": "fintech", "shipping-maritime": "shipping", "hotels-hospitality": "hotels", "b2b-saas": "software" };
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
      <Inner word={WORD[s.slug]} shot={sectors.indexOf(s) + 1} time="gold"><PageHead trail={trail} h1={s.h1} answer={s.answer} />
      <section className="sec pg" ><div className="wrap split">
        <div><h2 className="h2"><Weight>What your buyers ask</Weight></h2><p className="lead">Typical questions we would research first, in Google and in AI engines.</p></div>
        <ul className="chk">{s.asks.map((x, i) => <li key={x} data-in="" style={{ "--d": i, fontSize: "clamp(1.2rem,1.9vw,1.7rem)", letterSpacing: "-.03em" } as React.CSSProperties}><MagnifyingGlass size={22} weight="bold" aria-hidden="true" />{x}</li>)}</ul>
      </div></section>
      <section className="sec pg" ><div className="wrap"><h2 className="h2"><Weight>Where we would start</Weight></h2><ul className="tiles">{s.focus.map((w) => <li key={w.t} data-in=""><h3 className="h3">{w.t}</h3><p>{w.d}</p></li>)}</ul></div></section>
      <section className="sec pg faq" ><div className="wrap grid"><h2 className="h2 stick"><Weight>Common questions</Weight></h2><Faqs items={s.faqs} /></div></section>
      <section className="sec pg" ><div className="wrap"><h2 className="h2" style={{ marginBottom: 36 }}><Weight>Services that matter most here</Weight></h2><ul className="idx">{s.services.map((r) => bySlug(services, r)!).map((r) => <li key={r.slug}><Link href={`/services/${r.slug}`}><h3>{r.name}</h3><p>{r.line}</p><ArrowRight size={22} aria-hidden="true" /></Link></li>)}</ul></div></section>
      <EndAudit />
    </Inner></>
  );
}

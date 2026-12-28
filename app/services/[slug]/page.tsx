import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EndAudit, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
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
      <PageHead trail={trail} h1={s.h1} answer={s.answer} />
      <section className="sec alab pg" data-tone="light"><div className="wrap"><h2 className="h2"><Weight>What the work includes</Weight></h2><ul className="tiles">{s.work.map((w) => <li key={w.t} data-in=""><h3 className="h3">{w.t}</h3><p>{w.d}</p></li>)}</ul></div></section>
      <section className="sec alab pg" data-tone="light" style={{ paddingTop: 0 }}><div className="wrap split">
        <div><h2 className="h3">Signs you need it</h2><ul className="chk">{s.signs.map((x) => <li key={x}><ArrowRight size={18} weight="bold" aria-hidden="true" />{x}</li>)}</ul></div>
        <div><h2 className="h3">What you receive</h2><ul className="chk">{s.get.map((x) => <li key={x}><Check size={18} weight="bold" aria-hidden="true" />{x}</li>)}</ul></div>
      </div></section>
      <section className="sec alab pg faq" data-tone="light" style={{ paddingTop: 0 }}><div className="wrap grid"><h2 className="h2 stick"><Weight>Common questions</Weight></h2><Faqs items={s.faqs} /></div></section>
      <section className="sec alab pg" data-tone="light" style={{ paddingTop: 0 }}><div className="wrap"><h2 className="h2" style={{ marginBottom: 36 }}><Weight>Related</Weight></h2><ul className="idx">
        {s.related.map((r) => bySlug(services, r)!).map((r) => <li key={r.slug}><Link href={`/services/${r.slug}`}><h3>{r.name}</h3><p>{r.line}</p><ArrowRight size={22} aria-hidden="true" /></Link></li>)}
        {inSectors.slice(0, 2).map((r) => <li key={r.slug}><Link href={`/industries/${r.slug}`}><h3>{r.name}</h3><p>{r.short}</p><ArrowRight size={22} aria-hidden="true" /></Link></li>)}
        {reading.slice(0, 2).map((r) => <li key={r.slug}><Link href={`/guides/${r.slug}`}><h3>{r.h1}</h3><p>{r.description}</p><ArrowRight size={22} aria-hidden="true" /></Link></li>)}
      </ul></div></section>
      <EndAudit />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Read } from "@/components/Read";
import { Tiles } from "@/components/Tiles";
import { Faqs, Weight } from "@/components/ui";
import { bySlug, guides, services } from "@/lib/content";
import { abs, breadcrumb, faqPage, orgRef, organization, webpage, website } from "@/lib/schema";
import { site } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = bySlug(guides, (await params).slug)!, url = `/guides/${g.slug}`;
  return { title: g.title, description: g.description, alternates: { canonical: url }, openGraph: { type: "article", title: g.title, description: g.description, url, modifiedTime: site.updated } };
}
export default async function Page({ params }: P) {
  const g = bySlug(guides, (await params).slug);
  if (!g) notFound();
  const path = `/guides/${g.slug}`, trail: [string, string][] = [["Home", "/"], ["Guides", "/guides"], [g.h1.replace(/[:?].*/, ""), path]];
  const parts: [string, string][] = g.sections.map((s, i) => [`part-${i + 1}`, s.h]);
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage(path, g.title, g.description), breadcrumb(path, trail), faqPage(path, g.faqs), { "@type": "Article", "@id": `${abs(path)}#article`, headline: g.h1, description: g.description, abstract: g.answer, author: orgRef, publisher: orgRef, datePublished: site.updated, dateModified: site.updated, inLanguage: "en", image: `${site.url}/opengraph-image`, mainEntityOfPage: { "@id": `${abs(path)}#webpage` }, citation: g.sources.map((s) => s.u) }]} />
      <Inner><PageHead kind={g.slug} trail={trail} h1={g.h1} answer={g.description} />
      <div className="book"><Read parts={parts} />
        <article className="article">
          <p className="small" style={{ fontSize: 15 }}>By Visible. Updated <time dateTime={site.updated}>{new Date(site.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>. {g.minutes} minute read.</p>
          <p className="first">{g.answer}</p>
          {g.table && <div className="tbl" tabIndex={0} role="region" aria-label="Comparison"><table><thead><tr>{g.table.head.map((h) => <th key={h} scope="col">{h || <span className="vh">Aspect</span>}</th>)}</tr></thead><tbody>{g.table.rows.map(([h, ...c]) => <tr key={h}><th scope="row">{h}</th>{c.map((x) => <td key={x}>{x}</td>)}</tr>)}</tbody></table></div>}
          {g.sections.map((s, i) => <section key={s.h} id={parts[i][0]} data-in=""><h2>{s.h}</h2>{s.p.map((p) => <p key={p}>{p}</p>)}{s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}</section>)}
          <section className="plain"><h2>Questions</h2><Faqs items={g.faqs} /></section>
          <section><h2>Sources</h2><ul>{g.sources.map((s) => <li key={s.u}><a href={s.u} target="_blank" rel="noopener">{s.t}</a></li>)}</ul></section>
        </article>
      </div>
      <section className="work"><h2><Weight>We can do this for you</Weight></h2><Tiles items={g.links.slice(0, 3).map((l) => bySlug(services, l)!).map((s) => ({ href: `/services/${s.slug}`, title: s.name, line: s.line, kind: s.slug }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

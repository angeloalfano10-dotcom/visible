import type { Metadata } from "next";
import { EndAudit, Inner, PageHead } from "@/components/Inner";
import { JsonLd } from "@/components/JsonLd";
import { Read } from "@/components/Read";
import { Tiles } from "@/components/Tiles";
import { Faqs, Weight } from "@/components/ui";
import { cyprus as c, guides, services } from "@/lib/content";
import { abs, breadcrumb, faqPage, orgRef, organization, webpage, website } from "@/lib/schema";

const path = `/${c.slug}`;
export const metadata: Metadata = { title: c.title, description: c.description, alternates: { canonical: path }, openGraph: { title: c.title, description: c.description, url: path } };
const trail: [string, string][] = [["Home", "/"], ["SEO Cyprus", path]];
const parts: [string, string][] = c.sections.map((s, i) => [`part-${i + 1}`, s.h]);

export default function Page() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage(path, c.title, c.description), breadcrumb(path, trail), faqPage(path, c.faqs), { "@type": "Service", "@id": `${abs(path)}#service`, name: c.h1, serviceType: "Search engine optimisation", description: c.description, provider: orgRef, areaServed: ["Limassol", "Nicosia", "Larnaca", "Paphos", "Famagusta"].map((name) => ({ "@type": "City", name })).concat({ "@type": "Country", name: "Cyprus" }) }]} />
      <Inner><PageHead kind="local-seo" trail={trail} h1={c.h1} answer={c.description} />
      <div className="book"><Read parts={parts} />
        <article className="article">
          <p className="small" style={{ fontSize: 15 }}>By Visible. Updated <time dateTime={c.updated}>{new Date(c.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>.</p>
          <p className="first">{c.answer}</p>
          {c.sections.map((s, i) => <section key={s.h} id={parts[i][0]} data-in=""><h2>{s.h}</h2>{s.p.map((p) => <p key={p}>{p}</p>)}{s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}</section>)}
          <section className="plain"><h2>Questions</h2><Faqs items={c.faqs} /></section>
          <section><h2>Read more</h2><ul>{guides.map((g) => <li key={g.slug}><a href={`/guides/${g.slug}`}>{g.h1}</a></li>)}</ul></section>
        </article>
      </div>
      <section className="work"><h2><Weight>SEO services</Weight></h2><Tiles items={services.map((s) => ({ href: `/services/${s.slug}`, title: s.name, line: s.line, kind: s.slug }))} /></section>
      <EndAudit />
    </Inner></>
  );
}

import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Audit } from "@/components/Audit";
import { AuditBar } from "@/components/AuditBar";
import { Develop } from "@/components/Develop";
import { Disciplines } from "@/components/Disciplines";
import { Engines } from "@/components/Engines";
import { Field } from "@/components/Field";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { SectorList } from "@/components/SectorList";
import { Shift } from "@/components/Shift";
import { Mark, Cover, Faqs, Glyph, Weight, Wipe } from "@/components/ui";
import { homeFaqs } from "@/lib/content";
import { faqPage, orgRef, organization, webpage, website } from "@/lib/schema";
import { site } from "@/lib/site";
import limestone from "@/public/img/limassol-white-limestone-sea.webp";
import marina from "@/public/img/limassol-marina-sunset.webp";

const title = "SEO and GEO Agency in Limassol, Cyprus | Visible";
const description = "Visible is an SEO and GEO agency in Limassol, Cyprus. Rank in Google and get cited by ChatGPT, Gemini and Perplexity. Start with a free live site audit.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: { canonical: "/" }, openGraph: { title, description, url: "/" } };

const TALK = [
  ["We skyrocket your rankings overnight with our cutting-edge SEO secret sauce!", "We engineer compounding non-brand search share across commercial queries."],
  ["Unlock your brand's full digital potential seamlessly with our growth rockstars.", "Turn organic search into your lowest-CAC acquisition channel."],
  ["Guaranteed number one on Google.", "Nobody controls Google. We show you the work, the evidence and the enquiries, every month."],
];
const STAGES = [
  { when: "Weeks 1 to 2", t: "Diagnose", p: "We read your site as a crawler does, record who AI engines name in your market, and agree what a good lead is.", li: ["Full crawl and index review", "Baseline of AI citations", "One ranked list of work"], g: "scan", c: "st" },
  { when: "Weeks 3 to 6", t: "Repair", p: "We fix what stops pages from being read, then improve the pages that already get visits.", li: ["Access, speed and structure", "Rewritten money pages", "Tracking tied to enquiries"], g: "steps", c: "aegean" },
  { when: "Weeks 7 to 12", t: "Build", p: "We publish the pages your buyers need and start earning mentions outside your site.", li: ["Answers to real buying questions", "Local and language pages", "First stories pitched"], g: "rise", c: "dark" },
  { when: "Every month after", t: "Compound", p: "We keep what works, cut what does not, and report it on one page.", li: ["One-page report in plain terms", "Citation share by engine", "Next actions, in order of value"], g: "chart", c: "cop" },
];

export default function Home() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/", title, description), faqPage("/", homeFaqs), { "@type": "WebApplication", "@id": `${site.url}/#audit-tool`, name: "Visible website audit", url: `${site.url}/#audit`, applicationCategory: "BusinessApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, provider: orgRef, description: "Free audit that reads a website live and checks crawl access, indexing, content, structure, AI answer readiness, trust and speed." }]} />
      <Field />
      <section className="hero dark" id="top" data-window data-tone="dark">
        <Mark />
        <div className="say"><h1><span className="k">SEO and GEO agency in Limassol, Cyprus</span> <span className="ln"><Weight now>Make the right brands</Weight></span> <span className="ln"><Weight now>impossible to miss.</Weight></span></h1>
        <p className="lead">We get companies found in Google, and named by ChatGPT, Gemini and Perplexity.</p></div>
        <AuditBar />
      </section>
      <Shift />
      <div data-window className="over"><Wipe to="alabaster" /></div>
      <Audit />
      <Disciplines />
      <Engines />

      <div style={{ background: "var(--obsidian)" }}><Wipe to="alabaster" down /></div>
      <Develop src={marina} alt="Aerial view of Limassol Marina and the city at sunset"><h2 className="h2"><Weight>Search intelligence, not agency noise.</Weight></h2></Develop>
      <div className="over top2"><Wipe to="alabaster" /></div>
      <section className="sec alab place" data-tone="light">
        <div className="wrap txt">
          <div><h2 className="h3">Based in Limassol. Working across Cyprus, Europe and MENA.</h2>
            <p className="lead">We take on markets where one good enquiry is worth more than a thousand visits: property, finance, shipping, hospitality and software.</p>
            <p style={{ marginTop: 28 }}><Link className="tlink" href="/guides/how-to-choose-an-seo-agency-in-cyprus">Eight questions to ask any agency, including us <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link></p></div>
          <div className="pic"><Image src={limestone} alt="White limestone rocks above clear green sea in Limassol" sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" /><Cover /></div>
        </div>
      </section>

      <section className="sec alab talk" data-tone="light" style={{ paddingTop: 0 }}>
        <div className="wrap"><h2 className="h2"><Weight>Direct. Commercial. Zero fluff.</Weight></h2>
          <ol>{TALK.map(([no, yes]) => <li key={no}><p><s className="no" style={{ textDecoration: "none" }}><span className="vh">Not this: </span>{no}</s></p><p className="yes" data-in=""><span className="vh">This: </span>{yes.split(/(\S+-\S+)/).map((t, i) => (i % 2 ? <span key={i} style={{ whiteSpace: "nowrap" }}>{t}</span> : t))}</p></li>)}</ol></div>
      </section>

      <div data-window><Wipe to="alabaster" down /></div>
      <section className="sec clear dark mk" id="industries" data-window data-tone="dark">
        <div className="wrap" style={{ width: "100%" }}><div className="col">
          <h2 className="h2"><Weight>Built for markets where one enquiry counts.</Weight></h2>
          <SectorList />
        </div></div>
      </section>
      <div data-window><Wipe to="alabaster" /></div>

      <section className="sec alab met" id="method" data-tone="light">
        <div className="wrap"><h2 className="h2"><Weight>The first 90 days, week by week.</Weight></h2>
          <div className="deck">{STAGES.map((s, n) => (
            <div className="cardw" key={s.t} style={{ "--n": n } as CSSProperties}><article className={`card ${s.c}`}>
              <div><p className="when">{s.when}</p><h3>{s.t}</h3></div>
              <div><p>{s.p}</p><ul>{s.li.map((l) => <li key={l}><Check size={16} weight="bold" aria-hidden="true" />{l}</li>)}</ul></div>
              <Glyph kind={s.g} live />
            </article></div>))}</div></div>
      </section>

      <section className="sec alab faq" id="faq" data-tone="light" style={{ paddingTop: 0 }}>
        <div className="wrap grid"><div className="stick"><h2 className="h2"><Weight>Straight answers.</Weight></h2><p className="lead">What people ask before they hire a search agency.</p></div><Faqs items={homeFaqs} /></div>
      </section>

      <div data-window><Wipe to="alabaster" down /></div>
      <section className="sec clear dark con" id="contact" data-window data-tone="dark">
        <div className="wrap" style={{ width: "100%" }}><h2 className="h2"><Weight>Be the answer.</Weight></h2><p className="lead">Tell us what a good customer looks like. We will tell you what search can do about it.</p><LeadForm /></div>
      </section>
    </>
  );
}

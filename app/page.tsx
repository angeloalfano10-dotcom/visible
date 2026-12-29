import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Audit } from "@/components/Audit";
import { AuditBar } from "@/components/AuditBar";
import { Disciplines } from "@/components/Disciplines";
import { Field } from "@/components/Field";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Example } from "@/components/Example";
import { Sequence } from "@/components/Sequence";
import { SectorList } from "@/components/SectorList";
import { Cover, Faqs, Weight, Wipe } from "@/components/ui";
import { homeFaqs } from "@/lib/content";
import { faqPage, orgRef, organization, webpage, website } from "@/lib/schema";
import { site } from "@/lib/site";
import limestone from "@/public/img/limassol-white-limestone-sea.webp";

const title = "SEO and GEO Agency in Limassol, Cyprus | Visible";
const description = "Visible is an SEO and GEO agency in Limassol, Cyprus. Rank in Google and get cited by ChatGPT, Gemini and Perplexity. Start with a free live site audit.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: { canonical: "/" }, openGraph: { title, description, url: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/", title, description), faqPage("/", homeFaqs), { "@type": "WebApplication", "@id": `${site.url}/#audit-tool`, name: "Visible website audit", url: `${site.url}/#audit`, applicationCategory: "BusinessApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, provider: orgRef, description: "Free audit that reads a website live and checks crawl access, indexing, content, structure, AI answer readiness, trust and speed." }]} />
      <Field />
      <Sequence beats={["Your customers search on Google.", "Now they ask ChatGPT too.", "We make you the answer."]}>
        <div className="say"><h1><span className="k">SEO and GEO agency in Limassol, Cyprus</span> <span className="ln"><Weight now>Get found on Google</Weight></span> <span className="ln"><Weight now>and in ChatGPT.</Weight></span></h1>
        <p className="lead">We improve your website and content, so customers find you first when they search Google or ask AI.</p></div>
        <AuditBar />
      </Sequence>
      <Disciplines />
      <div data-window data-stage="case"><Wipe to="alabaster" down /></div>
      <Example />
      <Audit />

      <section className="alab place" data-tone="light">
        <div className="pic"><Image src={limestone} alt="White limestone rocks above clear green sea in Limassol" sizes="100vw" placeholder="blur" /><Cover /></div>
        <div className="txt"><h2 className="h2"><Weight>Based in Limassol.</Weight></h2>
          <div><p className="lead">We work with companies across Cyprus, Europe and MENA.</p>
            <p style={{ marginTop: 28 }}><Link className="tlink" href="/guides/how-to-choose-an-seo-agency-in-cyprus">How to choose an agency <ArrowRight size={16} weight="bold" aria-hidden="true" /></Link></p></div></div>
      </section>

      <section className="sec alab mk" id="industries" data-tone="light">
        <div className="wrap"><h2 className="h2"><Weight>Who we work with.</Weight></h2><SectorList /></div>
      </section>
      <section className="sec alab faq" id="faq" data-tone="light" style={{ paddingTop: 0 }}>
        <div className="wrap grid"><div className="stick"><h2 className="h2"><Weight>Common questions.</Weight></h2><p className="lead">Short answers, before you hire anyone.</p></div><Faqs items={homeFaqs} /></div>
      </section>

      <div data-window data-stage="contact"><Wipe to="alabaster" down /></div>
      <section className="sec clear dark con" id="contact" data-window data-stage="contact" data-tone="dark">
        <div className="wrap" style={{ width: "100%" }}><h2 className="h2"><Weight>Talk to us.</Weight></h2><p className="lead">Tell us about your business. We will reply with what we would do first.</p><LeadForm /></div>
      </section>
    </>
  );
}

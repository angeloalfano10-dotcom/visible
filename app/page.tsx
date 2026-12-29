import type { Metadata } from "next";
import { Audit } from "@/components/Audit";
import { AuditBar } from "@/components/AuditBar";
import { Disciplines } from "@/components/Disciplines";
import { Field } from "@/components/Field";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Dusk } from "@/components/Dusk";
import { Statement } from "@/components/Statement";
import { Example } from "@/components/Example";
import { Sequence } from "@/components/Sequence";
import { Faqs, Weight } from "@/components/ui";
import { homeFaqs } from "@/lib/content";
import { faqPage, orgRef, organization, webpage, website } from "@/lib/schema";
import { site } from "@/lib/site";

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
      <Example />
      <Audit />
      <Dusk>
        <Statement />
        <section className="qs faq" id="faq">
          <h2 className="h2"><Weight>Common questions.</Weight></h2><Faqs items={homeFaqs} />
        </section>
        <section className="sec clear con" id="contact">
          <div className="wrap" style={{ width: "100%" }}><h2 className="h2"><Weight>Talk to us.</Weight></h2><p className="lead">Tell us about your business. We will reply with what we would do first.</p><LeadForm /></div>
        </section>
      </Dusk>
    </>
  );
}

import type { Metadata } from "next";
import { Audit } from "@/components/Audit";
import { AuditBar } from "@/components/AuditBar";
import { JsonLd } from "@/components/JsonLd";
import { Contact } from "@/components/Contact";
import { Sequence } from "@/components/Sequence";
import { Work } from "@/components/Work";
import { Faqs, Weight } from "@/components/ui";
import { homeFaqs } from "@/lib/content";
import { faqPage, orgRef, organization, webpage, website } from "@/lib/schema";
import { site } from "@/lib/site";

/** What people ask before they buy. */
const faqs = ["What does Visible do?", "How does a company get recommended by AI?", "Which companies is Visible for?", "What does it cost?", "How long does SEO take?", "Can you guarantee first place on Google?", "Is the audit really free?", "What is GEO?"].map((q) => homeFaqs.find((f) => f.q === q)!);
const title = "SEO Agency in Limassol, Cyprus for Google and AI | Visible";
const description = "Visible is an SEO agency in Limassol, Cyprus. Get recommended on Google and by ChatGPT, Gemini and Perplexity, so more customers find you. Free audit.";
export const metadata: Metadata = { title: { absolute: title }, description, alternates: { canonical: "/" }, openGraph: { title, description, url: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd graph={[organization(), website(), webpage("/", title, description), faqPage("/", faqs), { "@type": "WebApplication", "@id": `${site.url}/#audit-tool`, name: "Visible website audit", url: `${site.url}/#audit`, applicationCategory: "BusinessApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, provider: orgRef, description: "Free audit that reads a website live and runs live technical tests on crawl access, indexing, content, structure, AI answer readiness, trust and speed." }]} />
      <Sequence form={<AuditBar />} title={<h1>Get found on Google and in ChatGPT.</h1>} lead="We are an SEO agency in Limassol that gets you recommended online, so more customers find you. Check yours free.">
        <h2>Would they find you?</h2>
        <p className="lead">Type your website. We test it live and show you what to fix first. Free.</p>
      </Sequence>
      <Work />
      <Audit />
        <section className="faqs plain" id="faq" data-tone="light">
          <h2 className="h2"><Weight>Questions</Weight></h2><Faqs items={faqs} />
        </section>
        <Contact>
          <h2 className="h2"><Weight>Talk to us</Weight></h2><ol className="how"><li data-in="">Tell us your website.</li><li data-in="" style={{ "--d": 3 } as React.CSSProperties}>We reply with a plan and a fixed price.</li><li data-in="" style={{ "--d": 6 } as React.CSSProperties}>We do the work and report every month.</li></ol>
        </Contact>
    </>
  );
}

import type { Metadata } from "next";
import { Inner, PageHead } from "@/components/Inner";
import { site } from "@/lib/site";
const title = "Privacy and Your Data", description = "What Visible collects through this website, why, and how to have it removed.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/privacy" } };
export default function Page() {
  return (
    <>
      <Inner word="privacy" shot={3} time="night"><PageHead trail={[["Home", "/"], ["Privacy", "/privacy"]]} h1="Privacy" answer="This site sets no advertising or analytics cookies. We hold only what you send us." />
      <section className="sec pg" ><div className="wrap"><div className="art">
        <section style={{ marginTop: 0 }}><h2>Contact form</h2><p>When you write to us, we receive your name, email, website and message. We use them to reply to you. We do not sell them or add you to a mailing list.</p></section>
        <section><h2>Website audit</h2><p>When you run an audit, our server visits the public pages of the address you enter. The text of those pages may be sent to an AI provider, through OpenRouter, to write the strategy section. We do not save the report. It exists only in your browser.</p><p>Your IP address is held in memory for a short time to limit repeated requests.</p></section>
        <section><h2>Your rights</h2><p>Under the GDPR you can ask to see, correct or delete your data. {site.email ? <>Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</> : <>Use the <a href="/#contact">contact form</a>.</>} You can also complain to the Commissioner for Personal Data Protection in Cyprus.</p></section>
      </div></div></section>
    </Inner></>
  );
}

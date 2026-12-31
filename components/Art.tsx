import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { Cursor } from "@phosphor-icons/react/dist/ssr/Cursor";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { MapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import type { CSSProperties } from "react";
import { Typed } from "./Typed";

const d = (n: number) => ({ "--n": n }) as CSSProperties;
const Tick = () => <i><Check size={18} weight="bold" /></i>;
const List = ({ of, scan }: { of: string[]; scan?: boolean }) => <ul className={`ais${scan ? " scanr" : ""}`}>{of.map((a, i) => <li key={a} style={d(i)}>{a}<Tick /></li>)}</ul>;

/** One moving picture per subject. The same pictures stand on the home page, in the lists and at the top of each page. */
const PICS = {
  "technical-seo": () => <List scan of={["Home page", "Prices", "Contact", "Photos"]} />,
  "content-strategy": () => <div className="web doc"><i /><strong>What does it cost?</strong><b /><b /><b /><b /></div>,
  "local-seo": () => <div className="map"><svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><path d="M-60 214 680 92M-60 57l480 286M150-40l100 380M330-40l-70 380M460-40l90 380M-60 294 680 222M-60 12l740 108" /></svg><em /><MapPin size={34} weight="fill" /><MapPin size={34} weight="fill" /><MapPin size={34} weight="fill" /><MapPin size={64} weight="fill" /><p><b>Your company</b>Open now</p></div>,
  "generative-engine-optimisation": () => <List of={["ChatGPT", "Gemini", "Perplexity"]} />,
  "digital-pr": () => <div className="press"><svg viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M70 60C70 170 200 130 200 240M200 60V240M330 60C330 170 200 130 200 240" pathLength={100} /></svg><span>News site</span><span>Magazine</span><span>Podcast</span><b>Your company</b></div>,
  conversion: () => <div className="web"><i /><b /><b /><span>Book now<em>Booked<Check size={18} weight="bold" /></em></span><Cursor className="ptr" size={34} weight="fill" /></div>,
  measurement: () => <ul className="mail">{["Can I book for July?", "What does it cost?", "Please call me back"].map((a, i) => <li key={a} style={d(i)}><EnvelopeSimple size={24} weight="fill" /><span><b>New enquiry</b>{a}</span></li>)}</ul>,
  "seo-vs-geo": () => <div className="vs"><ol><li /><li /><li /></ol><div><b /><b /><b /><b /></div></div>,
  "how-to-get-cited-by-chatgpt": () => <div className="chat"><p>Who should I call?</p><i /><div><b /><strong>Your company</strong><b /><b /></div></div>,
  "how-to-choose-an-seo-agency-in-cyprus": () => <List scan of={["Fixed price", "Monthly report", "Honest answers"]} />,
  "seo-cost-in-cyprus": () => <List scan of={["Pages that matter", "Competitors", "Your team's time"]} />,
  "local-seo-cyprus-google-maps": () => <List of={["Limassol", "Nicosia", "Larnaca", "Paphos"]} />,
  "greek-english-russian-seo": () => <List of={["Ελληνικά", "English", "Русский"]} />,
  "why-website-not-on-google": () => <List of={["robots.txt", "noindex", "Sitemap"]} />,
  "seo-audit-checklist": () => <List of={["Indexing", "Speed", "Content", "Trust"]} />,
  "how-long-does-seo-take": () => <List of={["Weeks", "Months"]} />,
  "seo-vs-google-ads": () => <List of={["SEO", "Google Ads"]} />,
  "website-redesign-seo": () => <List of={["Old address", "Redirect", "New page"]} />,
  "get-more-google-reviews": () => <List of={["Ask", "Reply", "Repeat"]} />,
  "seo-for-small-business-cyprus": () => <List of={["Profile", "Reviews", "One good page"]} />,
  "ecommerce-seo-cyprus": () => <List of={["Categories", "Products", "Delivery"]} />,
  privacy: () => <List scan of={["No ad cookies", "No tracking", "Never sold"]} />,
};
/** `asks` draws the search box instead, typing what those customers search for. */
export function Art({ kind, asks }: { kind?: string; asks?: string[] }) {
  const Pic = kind ? PICS[kind as keyof typeof PICS] : undefined;
  return <div className="pic" data-live="" aria-hidden="true">{asks ? <Typed asks={asks} /> : Pic && <Pic />}</div>;
}

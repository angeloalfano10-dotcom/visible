import { services, type Faq } from "./content";
import { site } from "./site";

const ORG = `${site.url}/#organization`;
export const abs = (path: string) => `${site.url}${path === "/" ? "" : path}`;

export const organization = () => ({
  "@type": ["Organization", "ProfessionalService"], "@id": ORG, name: site.name, url: site.url, slogan: site.tagline, description: site.description,
  logo: { "@type": "ImageObject", url: `${site.url}/logo.png`, width: 512, height: 512 }, image: `${site.url}/opengraph-image`,
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "CY", ...(site.street && { streetAddress: site.street }), ...(site.postcode && { postalCode: site.postcode }) },
  areaServed: [{ "@type": "City", name: "Limassol" }, { "@type": "Country", name: "Cyprus" }],
  knowsAbout: ["Search engine optimisation", "Generative engine optimisation", "Technical SEO", "Local SEO", "Structured data", "Digital PR", "Conversion rate optimisation"],
  ...(site.email && { email: site.email, contactPoint: { "@type": "ContactPoint", contactType: "sales", email: site.email, availableLanguage: "en" } }), ...(site.phone && { telephone: site.phone }), ...(site.profiles.length && { sameAs: site.profiles }),
  hasOfferCatalog: { "@type": "OfferCatalog", name: "Search services", itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", "@id": `${abs(`/services/${s.slug}`)}#service`, name: s.name, url: abs(`/services/${s.slug}`) } })) },
});
export const website = () => ({ "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name, publisher: { "@id": ORG }, inLanguage: "en" });
export const webpage = (path: string, name: string, description: string, type = "WebPage") => ({
  "@type": type, "@id": `${abs(path)}#webpage`, url: abs(path) || site.url, name, description, isPartOf: { "@id": `${site.url}/#website` }, about: { "@id": ORG }, inLanguage: "en", dateModified: site.updated,
  ...(path !== "/" && { breadcrumb: { "@id": `${abs(path)}#breadcrumb` } }),
});
export const breadcrumb = (path: string, trail: [string, string][]) => ({
  "@type": "BreadcrumbList", "@id": `${abs(path)}#breadcrumb`,
  itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(p) || site.url })),
});
export const faqPage = (path: string, faqs: Faq[]) => ({ "@type": "FAQPage", "@id": `${abs(path)}#faq`, mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
export const orgRef = { "@id": ORG };

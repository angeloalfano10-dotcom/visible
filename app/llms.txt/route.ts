import { cyprus, guides, homeFaqs, sectors, services } from "@/lib/content";
import { site } from "@/lib/site";
export const dynamic = "force-static";
export function GET() {
  const l = (path: string, name: string, d: string) => `- [${name}](${site.url}${path}): ${d}`;
  return new Response(`# ${site.name}

> ${site.description}

- Location: ${site.city}, ${site.country}
- Serves: Cyprus, Europe and MENA
- Free website audit: ${site.url}/#audit
${site.email ? `- Email: ${site.email}\n` : ""}
## SEO in Cyprus
${l("/seo-cyprus", "SEO services in Cyprus", cyprus.answer)}

## Services
${services.map((s) => l(`/services/${s.slug}`, s.name, s.line)).join("\n")}

## Industries
${sectors.map((s) => l(`/industries/${s.slug}`, s.name, s.short)).join("\n")}

## Guides
${guides.map((g) => l(`/guides/${g.slug}`, g.h1, g.answer)).join("\n")}

## Questions and answers
${homeFaqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

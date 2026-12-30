# Technical SEO: crawling, indexing, rendering, speed

## Crawling
- robots.txt controls **crawling, not indexing**. To remove a page, allow crawling and serve `noindex`; a blocked page's noindex is never seen.
- A robots.txt 4xx means allow all. A 5xx means treat as disallow all, so it is Critical.
- A named user-agent group **replaces** the `*` group for that bot; rules do not combine.
- Googlebot reads the first 2 MB of HTML. Inline base64 images and huge inline scripts can push content past it.
- Google has no crawl-rate setting. Crawl budget matters mainly above roughly 10,000 URLs or with runaway parameters.
- Sitemap: only canonical, indexable, 200 URLs; honest `lastmod`; at most 50,000 URLs or 50 MB per file. Google ignores `priority` and `changefreq`.

## Indexing
- Canonical is a hint. Self-canonicalise, keep it absolute, and make internal links, sitemap, hreflang and redirects agree with it. Do not combine it with noindex.
- Google can take up to about two weeks to re-evaluate a duplicate cluster, so an unchanged canonical soon after a fix proves nothing.
- Pagination: crawlable `<a href>` links and a self-canonical on every page. Never canonicalise page 2 to page 1. Google does not use rel=next/prev.
- Facets: index only combinations with real demand and unique stock. Keep the rest out of crawlable links.
- "Crawled, not indexed" is usually quality or duplication. "Discovered, not indexed" is usually crawl priority or weak internal links.

## JavaScript
- Put title, canonical, meta robots, main content, links and JSON-LD in the **initial HTML**. Many AI crawlers do not run JavaScript.
- If raw and rendered canonicals differ, Google may use either. A raw `noindex` that JS removes may still count.
- Google does not render pages that return a non-200 status.
- SSG or SSR for public pages, CSR for logged-in areas. Dynamic rendering is a stopgap.
- Navigation must be `<a href>`, not click handlers.

## URLs, redirects, status
Lowercase, hyphenated, short, one trailing-slash policy. Permanent moves use 301 or 308 in one hop. Missing pages return a real 404 or 410, not a 200 or a redirect home.

## Core Web Vitals (75th percentile of real users)
| Metric | Good | Poor | Usual causes |
|---|---|---|---|
| LCP | ≤ 2.5 s | > 4 s | slow server, late-discovered or lazy-loaded hero, render-blocking CSS/JS |
| INP | ≤ 200 ms | > 500 ms | long tasks, third-party scripts, heavy hydration |
| CLS | ≤ 0.1 | > 0.25 | images without dimensions, injected banners, font swap |

INP replaced FID in 2024. Judge by field data (CrUX, Search Console); use Lighthouse to diagnose. CWV is a real but modest signal, and relevance beats it. Never lazy-load the LCP image: give it `fetchpriority="high"` and dimensions.

## Mobile and page experience
Google indexes the mobile version, so content, metadata and schema must match desktop. Avoid full-screen interstitials. HTTPS is a light signal; other security headers are good practice, not ranking factors.

## Other engines
IndexNow notifies Bing, Yandex, Naver and Seznam. Google does not use it. Google's Indexing API is only for job postings and livestreams.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-technical/GUIDE.md`
- `library/dmpro-seo/skills/technical-seo/GUIDE.md`
- `library/web-quality-skills/skills/core-web-vitals/GUIDE.md`
- `library/web-quality-skills/skills/performance/GUIDE.md`
- `library/kostja-seo/skills/seo/technical/crawlability/GUIDE.md`
- `library/claude-seo/skills/seo-agentic/GUIDE.md`

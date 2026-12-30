# Audits: site, page, and "why aren't we ranking?"

## Order of work
Fix the first broken layer before the next one. A perfect title on a noindexed page is worth nothing.
1. **Reachable:** status codes, robots.txt, WAF or challenge pages, HTTPS
2. **Indexable:** noindex, canonicals, duplicates, sitemap, rendered HTML
3. **Relevant:** the page matches the intent of the results that already rank
4. **Useful:** original, complete, accurate, clear who wrote it
5. **Trusted:** internal links, external links, mentions
6. **Eligible:** schema, snippets, AI answers, local pack
7. **Converting:** the visit leads to something the business wants

## Workflow
1. Confirm scope: domain, market and language, business model, money pages, access (Search Console, analytics, code).
2. Collect evidence with tools (`tools.md`). Sample every template: home, category, detail, article, location.
3. Tag each finding **observed** (seen in output), **inferred** (likely, say why) or **not checked**.
4. Before reporting something missing, check the raw HTML *and* the rendered page. A 403 or challenge page is not evidence about the site.
5. Group by root cause. One template bug on 400 URLs is one finding.
6. Rank by impact × confidence ÷ effort, weighted to money pages.
7. If you have the code and the user wants fixes, fix, then re-run the same check.

## Severity
| Level | Meaning | Examples |
|---|---|---|
| Critical | Blocks indexing or risks a penalty | sitewide noindex, robots `Disallow: /`, robots.txt 5xx, back-button hijacking, hacked pages |
| High | Clearly suppresses important pages | canonical to wrong URL, content missing without JS, broken redirects, wrong-intent money page |
| Medium | Limits growth | weak titles, orphan pages, poor field CWV, thin templates |
| Low | Polish | alt gaps on minor images, missing optional schema fields |

Missing llms.txt, security headers, FAQ schema or a meta keywords tag is never High.

## Report shape
1. Verdict in two or three sentences: what is holding the site back
2. Top five actions: page(s), evidence, exact fix, effort, how to verify
3. Findings by layer, with severity and evidence label
4. What is already good, so nobody breaks it
5. Not checked, and what access would settle it
6. 30/60/90-day plan if asked

Give a score only if every part of it was measured, and call it a heuristic. Google publishes no SEO score. Never forecast rankings or traffic as a promise.

## Small local business shortcut
Check in this order: indexed at all → Google Business Profile category → one page per core service → title and H1 with service + city → matching name, address and phone → reviews → speed on a phone.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-audit/GUIDE.md`
- `library/claude-seo/skills/seo-page/GUIDE.md`
- `library/corey-seo/skills/seo-audit/GUIDE.md`
- `library/rampstack-seo/skills/seo-audit-orchestration/GUIDE.md`
- `library/claude-seo/skills/seo-sxo/GUIDE.md`

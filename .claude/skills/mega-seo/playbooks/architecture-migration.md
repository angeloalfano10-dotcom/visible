# Site structure, internal links and migrations

## Structure
- Important pages within about three clicks of home. Group by how customers think, not by org chart.
- URL paths reflect hierarchy: `/services/roof-repair`. No dates, IDs or deep nesting.
- Four to seven main nav items. Breadcrumbs mirror hierarchy.
- Subfolders are the simpler default over subdomains for content that should support the main site.

## Internal links
- Every indexable page has at least one contextual link from a relevant page. No orphans.
- Route strength: find pages with the most external links and traffic, and link them to relevant money pages.
- Descriptive, varied anchors. Hubs link to children, children link back and to siblings where useful.
- Update links to final URLs rather than relying on redirects.

## Migration (domain, platform, URL or design change)
**Before**
1. Inventory every URL from the union of: crawl, sitemap, CMS or routes, Search Console (16 months), analytics, backlink tool.
2. Map old → closest equivalent, one to one. Not everything to the homepage: Google treats that as soft 404s.
3. Collapse chains so every old URL takes one hop.
4. Baseline rankings, traffic, indexed count and top pages.
5. Test the whole map on staging. Keep staging behind a password.

**Launch**
301/308 live · production has no leftover `noindex` or `Disallow: /` · canonicals, hreflang, sitemap, schema and internal links use new URLs · analytics works · new sitemap submitted · Change of Address tool for domain moves only · old domain not blocked in robots.txt.

**After**
Watch 404s, logs, indexing and top pages daily for two weeks, then weekly. Some movement is normal for weeks. Keep redirects and the old domain permanently if you can, at least a year. Ask the best linking sites to update.

If you can avoid it, do not change domain, URLs, content and design at once: you will not know what broke.

## Go deeper
Paths from the skill folder:
- `library/corey-seo/skills/site-architecture/GUIDE.md`
- `library/illyism-seo/seo/domain-migration/GUIDE.md`
- `library/semrush-seo/skills/internal-link-audit/GUIDE.md`

# International and multilingual

## Decide first
Language or country targeting? Translate only for markets you can serve with real price, delivery and support. ccTLD is the strongest country signal but splits effort; subfolders (`/de/`) are the usual default; subdomains sit between.

## hreflang rules
1. Every version lists **all** versions **including itself**.
2. Links are returned: if A names B, B names A. Otherwise ignored.
3. Codes: ISO 639-1 language, optional ISO 3166-1 region. `en-GB` not `en-UK`; `ja` not `jp`; no region on its own; `zh-Hans`/`zh-Hant` for script.
4. Only canonical, indexable 200 URLs, absolute, matching the canonical exactly.
5. `x-default` for the selector or fallback page.
6. One method: HTML head, HTTP header or sitemap. Use the sitemap at scale.

hreflang swaps the right version into results. It does not improve rank, and it is a hint. Never canonicalise translations to the original: each is self-canonical.

## Content
- Research keywords per market. Translated keywords are often not what people type.
- Localise currency, units, examples, legal text, proof, titles and schema. Unreviewed bulk machine translation risks scaled content abuse.
- Do not force IP redirects. Googlebot mostly crawls from the US; offer a banner instead.
- Set the page `lang`. Keep one language per URL.
- Search Console's country targeting setting is gone.

Check which engine matters: Naver in Korea, Yandex in Russia, Baidu in China. AI answers differ by language too, so test prompts in the local one. Search layouts in the EEA differ, with aggregator and supplier units.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-hreflang/GUIDE.md`
- `library/claude-blog/skills/blog-localize/GUIDE.md`
- `library/claude-blog/skills/blog-locale-audit/GUIDE.md`

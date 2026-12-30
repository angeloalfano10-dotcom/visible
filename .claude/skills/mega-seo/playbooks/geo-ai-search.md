# GEO / AEO: getting cited and recommended by AI search

## Position to take
Google's own guide says optimising for its AI features "is still SEO": no special files, markup, chunking or rewrites are needed. Treat GEO as SEO fundamentals plus clear passages plus off-site presence. Anyone promising AI citations is guessing.

## Ladder: diagnose which rung is broken
1. **Retrievable:** the right bot can fetch it, and it is in the index behind the engine (Google for AI Overviews, AI Mode and Gemini; Bing-based for ChatGPT and Copilot; Brave for Claude, per the sources here)
2. **Cited:** a passage answers the prompt clearly
3. **Mentioned:** the brand appears in the answer
4. **Recommended:** it makes the shortlist. This depends mostly on what *third parties* say, so your own pages alone rarely fix it.

## Bots: check the one that matches the claim
| Goal | Bot to allow | Not the same as |
|---|---|---|
| Google Search, AI Overviews, AI Mode | Googlebot | Google-Extended (Gemini training and grounding) |
| ChatGPT Search | OAI-SearchBot | GPTBot (training) |
| Claude search | Claude-SearchBot | ClaudeBot (training) |
| Perplexity | PerplexityBot | Perplexity-User (user-triggered) |
| Copilot | Bingbot | |

Blocking training bots is a licensing choice and does not remove a site from those search products. Also check the CDN or WAF: robots.txt can say yes while Cloudflare says no. User-triggered fetchers may ignore robots.txt. Search Console has a separate "Search generative AI" include/exclude control.

## On the page
- Open each section with a direct answer in one or two sentences, then evidence. It must make sense quoted alone.
- Use headings that match real questions, tables for comparisons, lists for steps.
- Add specific facts with a source and date, named experts, and first-hand or original data. In the Princeton GEO study, quotations, statistics and citations raised visibility and keyword stuffing lowered it. That was a benchmark, not a promise.
- State price, limits, location and who it is for as plain text, not only in images or widgets.
- Put the key answer early. Passage-length rules (40–60 or 130–170 words) are readability heuristics.
- Change `dateModified` only after a real content change.

## Off the page
- In Ahrefs' 75,000-brand study, mentions correlated with AI visibility far more than backlinks did. Correlation only.
- Find the pages engines already cite for the category's prompts. Those lists, reviews, forums and videos are the outreach targets.
- Keep facts and positioning identical on Google/Bing profiles, LinkedIn, review sites and directories, with `sameAs` links.
- Take part in Reddit and YouTube honestly. Never fake reviews, accounts or mentions. Engine source mixes shift suddenly, so spread effort.

## llms.txt
Optional. Google says it neither helps nor hurts, and no major AI provider has confirmed using it. Create one if asked or for developer docs; never sell it as a ranking lever.

## Measuring
Pick 10–20 prompts that would change revenue, across problem, category, comparison and brand questions. Run each 3–5 times per engine, because answers vary. Log mentioned, cited, competitors, sources, factual errors, date. Recheck monthly. A web search is a *proxy*; do not report it as what ChatGPT said. Wrong facts in answers come first: fix the page that should state the fact, then the third-party source.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-geo/GUIDE.md`
- `library/corey-seo/skills/ai-seo/GUIDE.md`
- `library/boring-seo/skills/ai-search/GUIDE.md`
- `library/alireza-seo/aeo/GUIDE.md`
- `library/geo-seo-claude/geo/GUIDE.md`
- `library/claude-seo/skills/seo-geo/references/google-ai-optimization-guide.md`
- `library/corey-seo/skills/ai-seo/references/platform-ranking-factors.md`

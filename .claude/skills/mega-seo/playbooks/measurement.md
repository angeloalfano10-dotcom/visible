# Measurement and traffic drops

## Diagnose a drop, in this order
1. **Is it real?** Tracking changes, consent banner, bots, date range, seasonality. Compare year on year and Search Console clicks against analytics.
2. **Where?** Split by page, query, country, device, brand vs non-brand, search type.
3. **Which number moved?**

| Clicks | Impressions | Position | Likely |
|---|---|---|---|
| ↓ | = | = | results layout or AI answers took clicks, or a weaker title |
| ↓ | ↓ | = | demand fell, or fewer queries |
| ↓ | ↓ | ↓ | ranking loss: technical, quality, competitor or update |
| ↓ to zero | ↓ to zero | n/a | deindexed: noindex, robots, canonical, manual action, outage |

4. **What changed that day?** Deploys, CMS, redirects, robots, content edits, lost links.
5. **Only then** compare with confirmed Google updates (status.search.google.com). Matching dates are a hypothesis, not proof.
6. State one cause, the evidence for and against, the fix, and how you will know.

For core updates, improve overall usefulness; there is no quick switch, and recovery may take months. For a manual action, fix fully, document, then request review.

## What to track
| Level | Metrics |
|---|---|
| Business | leads, sales, revenue from organic landing pages |
| Demand | non-brand clicks, brand searches |
| Visibility | impressions and position by topic, map grid, AI prompt set |
| Health | valid indexed pages, crawl errors, field CWV |

Vanity: Domain Rating, total keyword count, average position over everything.

## Search Console tips
The data is sampled and hides rare queries. Data lags two to three days. Average position mixes queries, so filter first. Quick wins: positions 4–15 with high impressions; high position with a low CTR.

## Testing and expectations
Change one thing on a group of similar pages, keep a control group, record the date, wait for recrawl plus two to four weeks. Technical fixes can show in days or weeks, content in months, links in months. New sites take longer. Never guarantee a position.

## AI traffic
Referrals undercount it: many people see an answer, then search the brand. Track AI referrers, brand searches, direct visits and "how did you hear about us?" together.

## Go deeper
Paths from the skill folder:
- `library/rampstack-seo/skills/seo-traffic-diagnosis/GUIDE.md`
- `library/rampstack-seo/skills/seo-rank-tracking/GUIDE.md`
- `library/claude-seo/skills/seo-google/GUIDE.md`
- `library/claude-seo/skills/seo-drift/GUIDE.md`

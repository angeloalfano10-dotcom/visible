# Structured data

Schema helps engines understand a page and unlocks some rich results. It is not a general ranking boost, and Google says it is not required for AI features.

## Rules
- JSON-LD in the initial HTML. Absolute URLs, ISO 8601 dates, stable `@id`s linking entities.
- Mark up only what visitors can see on that page. Leave out unknown properties; never ship placeholders.
- Never invent ratings, reviews, prices or awards.
- Use the most specific accurate type.

## Which type
| Page | Type |
|---|---|
| Home | Organization (or LocalBusiness subtype), WebSite |
| Article | Article / BlogPosting / NewsArticle + Person |
| Product you sell | Product + Offer, shipping and return policy |
| Software | SoftwareApplication |
| Location or service area | Specific LocalBusiness subtype; `areaServed` for service-area firms |
| Service | Service with provider |
| Video page | VideoObject, Clip, BroadcastEvent |
| Job, event, course list, recipe | JobPosting, Event, Course, Recipe |
| Forum, user Q&A, profile | DiscussionForumPosting, QAPage, ProfilePage |
| Any deep page | BreadcrumbList |

## No longer worth recommending for Google
- **FAQPage:** rich results ended for all sites on 7 May 2026. Existing markup is harmless; adding it gains no Google feature. Visible FAQs can still help readers.
- **HowTo:** ended September 2023.
- **Retired 2025–26:** SpecialAnnouncement, CourseInfo, EstimatedSalary, LearningVideo, ClaimReview, VehicleListing, Practice Problem. Sitelinks search box is also gone.
- **Dataset** works for Dataset Search only.

## Reviews
A business cannot get star results from reviews of itself on its own site (LocalBusiness or Organization). Product reviews can qualify. Some countries restrict healthcare providers from publishing reviews at all: flag it for legal review.

## Product essentials
`name`, `image`, `offers` with numeric `price` (no symbol), ISO `priceCurrency`, full schema.org `availability` URL. Use `Offer`, not `AggregateOffer`, for merchant listings. Add `sku`/`gtin`/`brand`. The page, schema and Merchant Center feed must agree.

## Validate
Rich Results Test for eligibility, validator.schema.org for syntax, Search Console for live errors. Before calling schema missing, check the rendered HTML too; some platforms inject it or serve it only to verified crawlers.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-schema/GUIDE.md`
- `library/corey-seo/skills/schema/GUIDE.md`
- `library/semrush-seo/skills/schema-markup/GUIDE.md`

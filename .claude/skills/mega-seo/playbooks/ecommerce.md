# Ecommerce

## Priorities
1. **Category pages** usually hold the biggest non-brand demand. Give them useful filters, a short buying intro, links to subcategories, and stable stock.
2. **Product pages:** unique descriptions, specs table, real photos, reviews, price, delivery and returns in the HTML.
3. **Merchant Center:** free listings and AI shopping surfaces rely on the feed. Feed, page and schema must match.
4. **Guides and comparisons** that link to categories.

## Common structural problems
| Problem | Handling |
|---|---|
| Faceted URLs explode | Index only facets with demand; no crawlable links to the rest; clean canonicals |
| Variants | One parent page, or indexable variants only when people search them; ProductGroup markup |
| Out of stock, returning | Keep live, mark OutOfStock, show alternatives |
| Discontinued | 301 to the direct successor; otherwise keep if useful, or 404/410 |
| Same product, many categories | One canonical product URL |
| Manufacturer copy | Rewrite best sellers first |
| Infinite scroll | Paginated URLs with real links |
| Shopify `/collections/x/products/y` | Link internally to `/products/y` |

Product schema: see `schema.md`. Put price and availability in server HTML because they change often.

Image: several per product, large, descriptive alt text. Reviews: genuine, incentives disclosed.

Measure by category: non-brand clicks, revenue per landing page, index coverage of in-stock products, feed disapprovals.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-ecommerce/GUIDE.md`
- `library/claude-seo/extensions/shopify/skills/seo-shopify/GUIDE.md`
- `library/notfair-seo/seo/ecommerce-seo/WORKFLOW.md`
- `library/dmpro-seo/skills/technical-seo/site-architecture.md`
- `library/kostja-seo/skills/seo/technical/crawlability/GUIDE.md`

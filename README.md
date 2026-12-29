# Visible website

Next.js site for Visible, an SEO and GEO agency in Limassol.

## Run it

    npm install
    npm run dev        # http://localhost:4310
    npm test
    npm run build && npm start

## Before launch

1. Copy `.env.example` to `.env.local`. Add `OPENROUTER_API_KEY` (AI half of the audit), `LEAD_WEBHOOK_URL` (where enquiries go) and `NEXT_PUBLIC_SITE_URL` (your live address).
2. Fill in email, phone, street, postcode and profile links in `lib/site.ts`. They appear in the footer and in the structured data. Empty fields stay hidden.
3. Verify the site in Google Search Console and Bing Webmaster Tools, submit `/sitemap.xml`, and check that generative AI features are switched on in Search Console.

## Where things are

- `lib/content.ts`: every service, industry, guide and FAQ. Add an entry and its page, share image, sitemap line, schema and llms.txt entry follow.
- `lib/audit/`: the audit. `fetch.ts` only connects to public addresses. `checks.ts` holds the measured checks. `ai.ts` holds the prompt.
- `components/engine.ts`: the seven slabs of the logo in WebGL, and how they widen into the next page. `components/Glass.tsx`: the light behind fluted glass. `components/Journey.tsx`: the four-step picture of how the service works.

## Photo credits (Unsplash licence, free for commercial use)

- White limestone and sea, Limassol: Anna Krylova, https://unsplash.com/photos/FMpwCyXHV6s

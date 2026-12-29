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
- `components/engine.ts`: the opening scene in WebGL, one fragment shader that traces the sky, sun, glass bars and water. `components/Sequence.tsx`: turns scroll into the camera's progress and the captions. `components/Example.tsx` and `lib/example.ts`: the example client, an invented company labelled as such on the page; swap in a real client when there is one. `components/Glass.tsx`: the light behind fluted glass.

## Photo credits (Unsplash licence, free for commercial use)

- White limestone and sea, Limassol: Anna Krylova, https://unsplash.com/photos/FMpwCyXHV6s

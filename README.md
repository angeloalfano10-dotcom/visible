# Visible website

Next.js site for Visible, an SEO and GEO agency in Limassol.

## Run it

    npm install
    npm run dev        # http://localhost:4310
    npm test
    npm run build && npm start

## Before launch

1. Copy `.env.example` to `.env.local`. Add `OPENROUTER_API_KEY` (AI half of the audit), `RESEND_API_KEY` and `LEAD_EMAIL` (where enquiries go) and `NEXT_PUBLIC_SITE_URL` (your live address).
2. Fill in email, phone, street, postcode and profile links in `lib/site.ts`. They appear in the footer and in the structured data. Empty fields stay hidden.
3. Verify the site in Google Search Console and Bing Webmaster Tools, submit `/sitemap.xml`, and check that generative AI features are switched on in Search Console.

## Where things are

- `lib/content.ts`: every service, industry, guide and FAQ. Add an entry and its page, share image, sitemap line, schema and llms.txt entry follow.
- `lib/audit/`: the audit. `fetch.ts` only connects to public addresses. `checks.ts` holds the measured checks. `ai.ts` holds the prompt.
- `components/Sequence.tsx`: the opening. The seven logo bars become search results, a voice, then growth. `components/Fig.tsx` and `FIGS` in `lib/bars.ts` hold the drawings, each made of the same seven bars. `components/Curtain.tsx` is the change between pages

## Photo credits (Unsplash licence, free for commercial use)


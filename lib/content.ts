export type Faq = { q: string; a: string };
export type Service = {
  slug: string; bar: string; name: string; title: string; description: string; h1: string; answer: string; line: string;
  glyph: string; work: { t: string; d: string }[]; get: string[]; signs: string[]; faqs: Faq[]; related: string[];
};

export const services: Service[] = [
  {
    slug: "technical-seo", bar: "Technical SEO", name: "Technical SEO", glyph: "scan",
    title: "Technical SEO in Limassol, Cyprus",
    description: "Technical SEO for companies in Cyprus. We fix crawling, indexing, rendering and speed, so Google and AI engines can read every page that earns you money.",
    h1: "Technical SEO that gets every page read",
    line: "We fix what stops Google from reading and ranking your website.",
    answer: "Technical SEO is the work that lets search engines and AI crawlers reach, read and index a website. It covers crawl rules, rendering, site structure, duplicate pages, speed and structured data. It comes first because content on a page that cannot be read earns nothing.",
    work: [
      { t: "Crawl and index control", d: "We compare the pages you want found with the pages engines hold, then close the gap in both directions." },
      { t: "Rendering", d: "We check what exists in the HTML before JavaScript runs. Many AI crawlers never see the rest." },
      { t: "Structured data", d: "We describe your company, services, locations and people in one connected schema graph." },
      { t: "Speed", d: "We work on the three Core Web Vitals, measured on the phones your visitors use." },
      { t: "Migrations", d: "We map every old address to a new one before a redesign goes live, and watch the logs afterwards." },
      { t: "Languages", d: "We set up Greek, English and Russian versions so each audience lands on the right one." },
    ],
    get: ["A ranked list of what is broken", "Clear fixes your developer can start today", "A check that every fix is live"],
    signs: ["New pages take weeks to appear in Google", "Traffic fell after a redesign", "Search shows the wrong page or the wrong language"],
    faqs: [
      { q: "How long does technical SEO take to show results?", a: "Google has to crawl a page again before a fix counts. On a small site that can take days. On a large one it can take several weeks." },
      { q: "Do you need access to our website?", a: "Not to diagnose it. To make changes we either work in your system or write tickets for your developers. You choose." },
      { q: "Will you work with our existing developers?", a: "Yes. Each ticket states the problem, the evidence, the change and how to test it." },
    ], related: ["measurement", "content-strategy"],
  },
  {
    slug: "content-strategy", bar: "Content", name: "Content", glyph: "rise",
    title: "SEO Content Strategy in Cyprus",
    description: "SEO content strategy for Cyprus companies: the questions your buyers ask, answered on pages that rank in Google and get quoted by AI engines.",
    h1: "Content built on questions buyers ask",
    line: "We write the pages your buyers are searching for.",
    answer: "SEO content strategy decides which pages a company needs, what each must answer and how they link together. It starts from the questions buyers ask before spending money, not from a publishing calendar. One page that settles a buying question is worth more than twenty that restate it.",
    work: [
      { t: "Demand map", d: "Every query with commercial intent in your market, grouped by the decision behind it." },
      { t: "Page plan", d: "One page per decision, so your own pages stop competing with each other." },
      { t: "Expert interviews", d: "We record what your people know and competitors cannot copy, then write from that." },
      { t: "Answer-first writing", d: "Each section opens with the answer. Detail follows. People and machines both read it faster." },
      { t: "Repair", d: "We merge, rewrite or remove weak pages before we publish new ones." },
    ],
    get: ["A plan of the pages worth writing", "Finished pages, approved by your specialist", "A review of each page after it has had time to rank"],
    signs: ["The blog gets visits but no enquiries", "Several pages target the same search", "Competitors are quoted and you are not"],
    faqs: [
      { q: "Do you use AI to write content?", a: "We use it for research and checks. The facts, opinions and examples come from your people, because that is the part an engine cannot find elsewhere." },
      { q: "How many pages do we need?", a: "As many as there are separate buying decisions in your market. For most companies that is dozens, not hundreds." },
      { q: "Who approves the text?", a: "You do. In regulated sectors your compliance team reviews each page before it is published." },
    ], related: ["generative-engine-optimisation", "technical-seo"],
  },
  {
    slug: "local-seo", bar: "Local SEO", name: "Local SEO", glyph: "pulse",
    title: "Local SEO in Limassol and Across Cyprus",
    description: "Local SEO in Limassol: Google Business Profile, map results, reviews and location pages in the languages your customers search in.",
    h1: "Local SEO for Limassol and all of Cyprus",
    line: "We get you onto Google Maps results when someone nearby is ready to buy.",
    answer: "Local SEO makes a business appear when people search for a service in a place, such as \"dentist in Limassol\" or \"lawyer near me\". Google ranks local results on relevance, distance and prominence. We work on the two you can change: relevance and prominence.",
    work: [
      { t: "Google Business Profile", d: "Categories, services, photos and opening hours, complete and kept current." },
      { t: "Name, address, phone", d: "One identical set of details across your site, maps, directories and registries." },
      { t: "Location pages", d: "A useful page for each place you serve, not one page with the city name swapped." },
      { t: "Reviews", d: "A simple way to ask every customer, and a reply to each review." },
      { t: "Three languages", d: "People in Limassol search in English, Greek and Russian. We plan for the ones your customers use." },
    ],
    get: ["A corrected Google Business Profile", "Consistent listings across Cyprus directories", "Map rankings tracked by district"],
    signs: ["Competitors show on the map and you do not", "Directories list an old address or phone", "Visitors call to ask what your profile should say"],
    faqs: [
      { q: "How do I rank in Google Maps in Limassol?", a: "Complete your Google Business Profile, choose the most specific category, keep your details identical everywhere and collect steady, genuine reviews. Then support it with a location page on your own site." },
      { q: "Do I need an address in Limassol?", a: "To appear on the map there, you need a real presence or a service area. Without one, you can still rank in the normal results." },
      { q: "Should our site be in Greek, English or Russian?", a: "Use the languages your customers buy in. Each needs its own pages, written by someone fluent." },
    ], related: ["digital-pr", "conversion"],
  },
  {
    slug: "generative-engine-optimisation", bar: "AI search", name: "GEO and AI search", glyph: "wave",
    title: "Generative Engine Optimisation (GEO) in Cyprus",
    description: "GEO agency in Limassol, Cyprus. We make your company easy for ChatGPT, Gemini, Perplexity and Google AI Overviews to find, verify and cite.",
    h1: "Generative engine optimisation: be the source AI cites",
    line: "We help ChatGPT, Gemini and Perplexity find your company and recommend it.",
    answer: "Generative engine optimisation (GEO) is the work of getting a company named and cited in answers from AI engines such as ChatGPT, Gemini, Perplexity and Google AI Overviews. It has three parts: let AI crawlers in, publish facts worth quoting, and make sure independent sources confirm them.",
    work: [
      { t: "Prompt research", d: "We collect the questions your buyers put to AI engines and record who gets named today." },
      { t: "Crawler access", d: "We check robots.txt, firewalls and rendering for each AI crawler, one by one." },
      { t: "Pages worth quoting", d: "We add sourced facts and first-hand detail to key pages, with the answer placed first." },
      { t: "Entity clarity", d: "We make your name, people, place and services consistent wherever an engine looks." },
      { t: "Outside confirmation", d: "We earn mentions on the sites these engines already cite in your market." },
      { t: "Citation tracking", d: "We repeat the same prompts on a schedule and report how often you appear." },
    ],
    get: ["A report on who AI recommends in your market", "Pages rewritten so AI can quote them", "Regular tracking of how often you are named"],
    signs: ["ChatGPT names competitors but not you", "AI answers about you are wrong or out of date", "Search impressions hold while clicks fall"],
    faqs: [
      { q: "What is the difference between SEO and GEO?", a: "SEO earns a position in a list of links. GEO earns a mention inside a written answer. Google treats both as the same discipline, and most of the work is shared: a site that can be crawled, original facts and outside trust." },
      { q: "Can you guarantee a mention in ChatGPT?", a: "No, and neither can anyone else. Answers change between users and from day to day. We track a fixed set of prompts over time, so you can see the trend." },
      { q: "Is GEO worth it if we already rank in Google?", a: "Yes, if your buyers use AI answers. Ranking well is the best start. The extra work is access for other crawlers, consistent facts and tracking who gets named." },
    ], related: ["content-strategy", "digital-pr"],
  },
  {
    slug: "digital-pr", bar: "Digital PR", name: "Digital PR", glyph: "steps",
    title: "Digital PR and Link Building in Cyprus",
    description: "Digital PR for Cyprus companies. We earn coverage and links from publications your buyers read and search engines trust. No bought links.",
    h1: "Digital PR that earns coverage and links",
    line: "We get your company mentioned in publications that Google and AI trust.",
    answer: "Digital PR earns coverage and links by giving journalists something worth publishing, such as original data or an expert view. Links from trusted sites help a company rank. Mentions on them help AI engines confirm that it is real and relevant.",
    work: [
      { t: "Source mapping", d: "We list the publications that search and AI engines already cite in your sector." },
      { t: "Original data", d: "We turn what you know about your market into a study a journalist can use." },
      { t: "Expert comment", d: "We place your specialists in stories that are already being written." },
      { t: "Link repair", d: "We recover links that point to pages you have moved or deleted." },
    ],
    get: ["A list of target publications with reasons", "Stories ready to pitch", "A log of every mention and link earned"],
    signs: ["Competitors have press coverage and you do not", "Good pages stay on page two", "Past links were bought, and it worries you"],
    faqs: [
      { q: "Do you buy links?", a: "No. Google treats paid links that pass ranking credit as spam, and the risk falls on your site." },
      { q: "Do you work with media outside Cyprus?", a: "Yes, when your buyers are abroad. Shipping, finance and property stories often belong in trade press in London, Athens or Dubai." },
      { q: "How many links will we get?", a: "We do not sell a number. We agree on target publications and report every result, including the pitches that failed." },
    ], related: ["generative-engine-optimisation", "content-strategy"],
  },
  {
    slug: "conversion", bar: "Conversion", name: "Conversion", glyph: "funnel",
    title: "Conversion Rate Optimisation in Cyprus",
    description: "Conversion rate optimisation for search traffic in Cyprus. We turn more of the visitors you already have into qualified enquiries.",
    h1: "Turn search visits into enquiries",
    line: "We turn more of your website visitors into enquiries.",
    answer: "Conversion rate optimisation raises the share of visitors who enquire, book or buy. We start with the pages that already receive search traffic, because improving them pays back before any new ranking does.",
    work: [
      { t: "Page review", d: "We compare what the search promised with what the page delivers in the first five seconds." },
      { t: "Forms", d: "We cut fields, fix error messages and test the whole path on a phone." },
      { t: "Proof", d: "We put licences, people, prices and process next to the decision they support." },
      { t: "Testing", d: "We test where traffic allows a fair result. Where it does not, we say so and use research." },
    ],
    get: ["Your highest-value pages, reviewed and rewritten", "Forms that work on every device", "Lead quality tracked, not only lead count"],
    signs: ["Traffic grows and enquiries do not", "Most leads are a poor fit", "Mobile visitors leave at the form"],
    faqs: [
      { q: "Do we have enough traffic to test?", a: "Often not, and that is fine. Below a few hundred conversions a month, user research and clear fixes teach more than an A/B test." },
      { q: "Do you redesign websites?", a: "We redesign the pages that decide revenue. A full rebuild is rarely the first step." },
      { q: "How do you define a good lead?", a: "With your sales team, before work starts. We then report on that definition." },
    ], related: ["measurement", "local-seo"],
  },
  {
    slug: "measurement", bar: "Measurement", name: "Measurement", glyph: "chart",
    title: "SEO Reporting and Analytics in Cyprus",
    description: "SEO reporting tied to revenue. We track non-brand search, AI citations, enquiries and cost per lead for companies in Cyprus.",
    h1: "SEO reporting your finance team can use",
    line: "We show you what search brings in: enquiries, cost and revenue.",
    answer: "SEO measurement connects search activity to money. We separate people who searched for your name from people who found you through a service, then follow the second group to an enquiry and its value.",
    work: [
      { t: "Clean tracking", d: "Analytics, Search Console and your CRM, set up with consent and checked against each other." },
      { t: "Brand and non-brand", d: "Reported apart, because only the second shows new demand." },
      { t: "AI citations", d: "A fixed set of prompts, run on a schedule, with every source recorded." },
      { t: "Cost per enquiry", d: "Search compared with paid channels on the same terms." },
    ],
    get: ["One page a month with results, reasons and next steps", "A live dashboard you own", "Accounts in your name from the first day"],
    signs: ["Reports list rankings and never revenue", "Nobody knows which channel produced a lead", "Your last agency owns the accounts"],
    faqs: [
      { q: "What do you report every month?", a: "Non-brand clicks, qualified enquiries, cost per enquiry, AI citation share, what we changed and what comes next." },
      { q: "Who owns the data?", a: "You do. Every account is opened in your company's name." },
      { q: "Can AI citations be measured?", a: "Yes, by sampling. We run the same prompts repeatedly and report how often you appear. It is a trend, not an exact count." },
    ], related: ["technical-seo", "conversion"],
  },
];

export type Sector = { slug: string; name: string; short: string; title: string; description: string; h1: string; answer: string; asks: string[]; focus: { t: string; d: string }[]; faqs: Faq[]; services: string[]; noun: string };
export const sectors: Sector[] = [
  {
    slug: "real-estate", name: "Real estate", short: "Developers and agencies selling to buyers who start their search abroad.", noun: "property developer",
    title: "SEO for Real Estate in Cyprus", description: "SEO and AI search for property developers and agencies in Cyprus. Reach buyers who research from abroad, before they contact a portal.",
    h1: "SEO for real estate developers in Cyprus",
    answer: "SEO for real estate in Cyprus means being found by buyers who research from another country, often in another language, for months before they call. Portals win the broad searches. Developers can win the specific ones: a district, a project, a tax question or a residency rule.",
    asks: ["Is Limassol property a good investment?", "New apartments near Limassol Marina", "What taxes do foreigners pay when buying in Cyprus?"],
    focus: [
      { t: "District pages", d: "Prices, schools, distances and plans for each area, kept current. Portals rarely go this deep." },
      { t: "Project pages that stay", d: "One lasting address per development, from launch to resale, so its authority is not thrown away." },
      { t: "Buyer questions", d: "Clear pages on tax, title deeds, VAT and residency, reviewed by your lawyer." },
    ],
    faqs: [
      { q: "Can a developer outrank property portals?", a: "Rarely for broad terms such as \"apartments for sale in Cyprus\". Often for projects, districts and buyer questions, where portals have thin pages." },
      { q: "Which languages matter for property buyers?", a: "It depends on who buys from you. Check your past sales by nationality first, then build for the top two." },
    ], services: ["content-strategy", "local-seo", "generative-engine-optimisation"],
  },
  {
    slug: "fintech-forex", name: "Fintech and FX", short: "CySEC-regulated firms where every claim must survive compliance.", noun: "CySEC-regulated broker",
    title: "SEO for Fintech and Forex in Cyprus", description: "SEO and AI search for CySEC-regulated fintech and forex firms. Search growth that passes compliance and holds up to Google's standards for finance.",
    h1: "SEO for CySEC-regulated fintech and forex",
    answer: "SEO for fintech and forex firms has to satisfy two readers: a regulator and a search engine. Google applies stricter quality standards to pages about money. Clear licensing, named authors and accurate risk wording serve both.",
    asks: ["Which brokers are regulated by CySEC?", "How do I check a broker's licence?", "Best payment provider for a Cyprus company"],
    focus: [
      { t: "Licence clarity", d: "Your entity, licence number and regulator stated the same way on every page and in structured data." },
      { t: "Compliance workflow", d: "Approval built into production, with a record of who signed off each version." },
      { t: "Entities by market", d: "Each regulated entity separated by country, so the right terms reach the right visitor." },
    ],
    faqs: [
      { q: "Do you know CySEC marketing rules?", a: "We build for review by your compliance team, who have the final say on every page. We do not give legal advice." },
      { q: "Why are finance sites harder to rank?", a: "Google holds pages that can affect someone's money to a higher standard. It looks for real expertise, clear ownership and outside reputation." },
    ], services: ["technical-seo", "generative-engine-optimisation", "digital-pr"],
  },
  {
    slug: "shipping-maritime", name: "Shipping", short: "Ship managers and marine services with few buyers and large contracts.", noun: "ship management company",
    title: "SEO for Shipping and Maritime in Cyprus", description: "SEO and AI search for ship managers and maritime companies in Limassol. Be found by the few buyers whose contracts matter.",
    h1: "SEO for shipping and maritime companies",
    answer: "SEO for maritime companies is about a small number of valuable searches. A term with twenty searches a month can matter if one of them is a fleet manager choosing a supplier. We plan by contract value, not by search volume.",
    asks: ["Ship management companies in Limassol", "Crew management for tankers", "How does Cyprus tonnage tax work?"],
    focus: [
      { t: "Capability pages", d: "One page per vessel type and service, with certificates and scope." },
      { t: "Crew recruitment", d: "Separate pages for seafarers, so job searches do not crowd out client searches." },
      { t: "Trade press", d: "Expert comment in the publications that shipping people and AI engines both read." },
    ],
    faqs: [
      { q: "Is SEO worth it when most business comes from contacts?", a: "Yes, as a check. People who hear your name look you up before they call. What they find either supports the introduction or weakens it." },
      { q: "Search volume in our niche is tiny. Does that matter?", a: "Less than you would think. We rank terms by the value of the contract behind them." },
    ], services: ["content-strategy", "digital-pr", "technical-seo"],
  },
  {
    slug: "hotels-hospitality", name: "Hospitality", short: "Hotels and restaurants that want the booking without the commission.", noun: "boutique hotel",
    title: "SEO for Hotels in Cyprus", description: "SEO and AI search for hotels, resorts and restaurants in Cyprus. Win more direct bookings and depend less on booking platforms.",
    h1: "SEO for hotels that want direct bookings",
    answer: "SEO for hotels aims at direct bookings, which carry no platform commission. Booking platforms win broad searches such as \"hotels in Limassol\". A hotel can win its own name, its location details and the specific reasons a guest would choose it.",
    asks: ["Quiet beach hotels in Limassol for couples", "Hotels in Cyprus open in winter", "Best place for a wedding near Paphos"],
    focus: [
      { t: "Your own name", d: "Platforms bid on it. Your site should be the best answer and the easiest place to book." },
      { t: "Specific stays", d: "Pages for weddings, winter sun, families and business travel, each with real detail." },
      { t: "Hotel data", d: "Rooms, facilities and policies in structured data, so AI trip planners can match you." },
    ],
    faqs: [
      { q: "Can we stop using booking platforms?", a: "Most hotels should not. The aim is a better mix: platforms for discovery, your own site for guests who already know your name." },
      { q: "Do people plan trips with AI?", a: "Many do. They ask detailed questions, and hotels that publish detailed facts are easier to recommend." },
    ], services: ["local-seo", "conversion", "generative-engine-optimisation"],
  },
  {
    slug: "b2b-saas", name: "B2B SaaS", short: "Software built in Cyprus and sold everywhere.", noun: "B2B software company",
    title: "SEO for B2B SaaS Companies in Cyprus", description: "SEO and AI search for B2B SaaS companies based in Cyprus. Turn organic search into the acquisition channel with the lowest cost.",
    h1: "SEO for SaaS companies based in Cyprus",
    answer: "SEO for B2B SaaS targets people comparing tools, often by asking an AI engine for a shortlist. The pages that matter most are comparisons, alternatives, integrations and use cases. They answer the question asked just before a demo.",
    asks: ["Best CRM for forex brokers", "Alternatives to our main competitor", "Does this tool integrate with HubSpot?"],
    focus: [
      { t: "Comparison pages", d: "Fair, specific and current, including the cases where you are not the best fit." },
      { t: "Integration pages", d: "One for each tool your buyers already use, with setup steps." },
      { t: "Shortlist presence", d: "Accurate profiles on the review sites that AI engines cite for software." },
    ],
    faqs: [
      { q: "Should a SaaS company start with a blog?", a: "Usually not. Start with comparison, integration and use-case pages, because those readers are choosing now." },
      { q: "We sell worldwide. Does a Cyprus agency make sense?", a: "Search work does not depend on location. Being in Limassol helps with speed, time zone and meeting in person." },
    ], services: ["content-strategy", "conversion", "measurement"],
  },
];

export type Guide = { slug: string; title: string; h1: string; description: string; answer: string; minutes: number; sections: { h: string; p: string[]; list?: string[] }[]; table?: { head: string[]; rows: string[][] }; sources: { t: string; u: string }[]; faqs: Faq[]; links: string[] };
export const guides: Guide[] = [
  {
    slug: "seo-vs-geo", title: "SEO vs GEO: What Is the Difference?", h1: "SEO vs GEO: what is the difference?", minutes: 4,
    description: "SEO earns a place in a list of links. GEO earns a mention inside an AI answer. See what they share, where they differ and which to do first.",
    answer: "SEO (search engine optimisation) earns your page a position in a list of links. GEO (generative engine optimisation) earns your company a mention or citation inside an answer written by AI. Both need a site that can be crawled, clear facts and trust from other sites. Most companies should fix SEO first, because AI engines often find their sources through search.",
    table: { head: ["", "SEO", "GEO"], rows: [["You win", "A position in the results", "A mention or citation in the answer"], ["People see", "Your title and description", "Your name, or a fact taken from your page"], ["Outside trust", "Links", "Links and mentions, with or without a link"], ["Measured by", "Rankings, clicks, enquiries", "Share of answers that name you"], ["Stability", "Moves over weeks", "Can change with every answer"]] },
    sections: [
      { h: "Why does GEO matter now?", p: ["AI summaries change what people do on a results page. Pew Research Center studied the browsing of 900 US adults in March 2025. When Google showed an AI summary, people clicked a traditional result in 8% of visits. Without one, they clicked in 15%.", "The same study found that longer questions trigger summaries more often: 8% of searches with one or two words, against 53% of searches with ten words or more. Detailed questions are often the ones asked by serious buyers."] },
      { h: "What do SEO and GEO have in common?", p: ["Most of the work. Google says so directly: its AI features run on the same ranking systems as normal search, so from its point of view GEO is still SEO. A page must be indexed and allowed to show a snippet before an AI Overview can use it.", "Both reward first-hand facts, a clear structure and a good reputation elsewhere."] },
      { h: "Which GEO tactics can you ignore?", p: ["Google lists several that do nothing in its search: llms.txt files, cutting content into tiny chunks, rewriting text only for AI, chasing fake mentions and adding special schema for AI. Some other engines may treat these differently, but none of them should come before the basics."] },
      { h: "What is different about GEO?", p: ["Three things need separate attention."], list: ["Access: AI companies run their own crawlers, and a firewall that allows Googlebot may block them.", "Coverage: an engine may split one question into several searches, so a page should answer the follow-up questions too.", "Consistency: if your site, LinkedIn and directories disagree, an engine has a reason to leave you out."] },
      { h: "Which should you do first?", p: ["Fix access and indexing first, because both depend on them. Then add what only you know to your most valuable pages. Then earn genuine outside mentions. That order serves SEO and GEO at the same time."] },
    ],
    sources: [{ t: "Google Search Central: optimizing your website for generative AI features", u: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" }, { t: "Pew Research Center, July 2025: Google users are less likely to click on links when an AI summary appears", u: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/" }],
    faqs: [{ q: "Does GEO replace SEO?", a: "No. AI engines often find sources through search indexes, so weak SEO limits GEO." }, { q: "Is AEO the same as GEO?", a: "Nearly. AEO (answer engine optimisation) is an older term that covers featured snippets and voice answers as well. The work overlaps almost completely." }],
    links: ["generative-engine-optimisation", "technical-seo", "content-strategy"],
  },
  {
    slug: "how-to-get-cited-by-chatgpt", title: "How to Get Your Company Cited by ChatGPT", h1: "How to get your company cited by ChatGPT", minutes: 5,
    description: "A practical order of work for being named in ChatGPT, Gemini and Perplexity: crawler access, quotable passages, a clear identity and outside proof.",
    answer: "To be cited by ChatGPT, let OAI-SearchBot crawl your site, put your key facts in plain HTML, answer the questions buyers ask with facts only you have, and earn genuine mentions on sites that engines already trust. Nobody can guarantee a citation. These steps remove the common reasons for being left out.",
    sections: [
      { h: "Which AI crawlers should you allow?", p: ["Search crawlers and training crawlers are separate, and you can treat them differently. To appear in ChatGPT search, allow OAI-SearchBot. GPTBot collects training data, so blocking it is a policy choice."], list: ["OAI-SearchBot: ChatGPT search", "PerplexityBot: Perplexity", "Claude-SearchBot: Claude search", "Googlebot: Google Search, including AI Overviews", "Bingbot: Bing and Copilot"] },
      { h: "How should a page be written?", p: ["Write for the buyer first. Put the answer at the start of each section, then the detail, the numbers and the source. There is no ideal length, and Google says you do not need to break a page into small chunks for AI."] },
      { h: "Which facts are worth quoting?", p: ["Facts that only you can supply. Prices and what changes them. Timelines. Licence numbers. How many projects you have completed, and where. A general claim such as \"high quality service\" gives an engine nothing to repeat."] },
      { h: "How do engines check who you are?", p: ["They compare sources. Use one company name, address and description on your site, Google Business Profile, LinkedIn and registries. Connect them with Organization structured data and sameAs links."] },
      { h: "How do you measure AI citations?", p: ["Write 20 to 50 questions your buyers ask. Run them on a schedule in each engine. Record whether you are named, who else is and which pages are cited. One answer means little. The trend over several weeks is useful."] },
    ],
    sources: [{ t: "OpenAI: overview of OpenAI crawlers", u: "https://developers.openai.com/api/docs/bots" }, { t: "Google Search Central: optimizing your website for generative AI features", u: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" }],
    faqs: [{ q: "Does an llms.txt file help?", a: "Not in Google, which says it ignores the file. Other services may read it. It does no harm, so publish one last, if at all." }, { q: "How long does it take?", a: "OpenAI says a robots.txt change takes about 24 hours to reach ChatGPT search. Outside mentions take months." }],
    links: ["generative-engine-optimisation", "digital-pr", "measurement"],
  },
  {
    slug: "how-to-choose-an-seo-agency-in-cyprus", title: "How to Choose an SEO Agency in Cyprus", h1: "How to choose an SEO agency in Cyprus", minutes: 4,
    description: "Eight questions to ask any SEO agency in Cyprus before you sign, including us, and the answers that should make you leave.",
    answer: "Choose an SEO agency in Cyprus by asking what it will change on your site, how it reports enquiries, who owns the accounts and how it earns links. Leave if it guarantees a ranking, will not name its methods or keeps your data in its own accounts.",
    sections: [
      { h: "What should you ask before signing?", p: ["Ask every agency on your list the same questions, including us."], list: ["What would you change first on our site, and why?", "Which searches would bring us customers, not only visitors?", "How do you separate brand searches from new demand?", "Where do your links come from?", "Who writes the content, and who checks the facts?", "How do you track mentions in AI answers?", "Do we own every account and page from the first day?", "What happens if we leave after six months?"] },
      { h: "What are the warning signs?", p: ["A guaranteed first position is the clearest one. Google states that no one can guarantee a number one ranking. Others are a fixed number of links per month, reports that show only rankings, and contracts that lock you out of your own analytics."] },
      { h: "Does the agency need to be in Cyprus?", p: ["Not for technical work. It helps when your customers are here, because local search mixes English, Greek and Russian, and small directories and local press carry weight. It also helps if you prefer to meet in person."] },
      { h: "What does SEO cost in Cyprus?", p: ["Price depends on three things: how many pages matter, how strong your competitors are and how much your own team can do. Ask for a scope that lists the work, not only a monthly fee. Then compare agencies on the scope."] },
    ],
    sources: [{ t: "Google Search Central: do you need an SEO?", u: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo" }],
    faqs: [{ q: "How long should an SEO contract be?", a: "Long enough to see work crawled and ranked, which usually takes several months, with a clear exit. Be wary of a year with no way out." }, { q: "Can we do SEO ourselves?", a: "Partly. Your team can keep the Google Business Profile current, collect reviews and write down what it knows. Outside help earns its cost on technical work, planning and coverage." }],
    links: ["technical-seo", "local-seo", "measurement"],
  },
  {
    slug: "seo-cost-in-cyprus", title: "How Much Does SEO Cost in Cyprus?", h1: "How much does SEO cost in Cyprus?", minutes: 3,
    description: "What decides the price of SEO in Cyprus, what a quote should list, and the offers to avoid. Read this before you compare SEO companies.",
    answer: "SEO prices in Cyprus depend on three things: how many pages matter to your sales, how strong your competitors are and how much your own team can do. Two quotes are only comparable when each one lists the work. Ask for a written scope and a fixed price before anything starts.",
    sections: [
      { h: "What changes the price?", p: ["A local business with a few services needs far less work than a company selling abroad in several languages."], list: ["Size: the number of services, places and languages that need their own pages.", "Competition: how good the pages already ranking for your searches are.", "Condition: whether your site has faults that stop Google reading it.", "Your own time: who writes, who checks facts and who makes changes to the site."] },
      { h: "What should an SEO quote include?", p: ["A monthly fee on its own tells you nothing. Ask for these in writing."], list: ["The pages and fixes that come first, and why", "Who writes the content and who approves it", "How links and mentions are earned", "What the monthly report shows", "Who owns the accounts and the pages", "How to end the contract"] },
      { h: "Which offers should you avoid?", p: ["A guaranteed first place is not something anyone can sell. Google states that no one can guarantee a number one ranking. Be careful with packages that promise a set number of links each month, because paid links that pass ranking credit break Google's spam rules."] },
      { h: "How do you know it is worth it?", p: ["Count enquiries, not only rankings. Agree before the start what a good enquiry is, then compare the cost of each one with what you pay for enquiries from ads."] },
    ],
    sources: [{ t: "Google Search Central: do you need an SEO?", u: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo" }],
    faqs: [{ q: "How much does Visible charge?", a: "Visible gives a fixed price in writing before any work begins. The audit that comes first is free." }, { q: "Is cheap SEO worth it?", a: "Only if you can see the work. A low fee that buys automated reports or bought links can cost more to undo than it saved." }],
    links: ["technical-seo", "content-strategy", "measurement"],
  },
  {
    slug: "local-seo-cyprus-google-maps", title: "Local SEO in Cyprus: Rank on Google Maps", h1: "Local SEO in Cyprus: how to rank on Google Maps", minutes: 4,
    description: "How businesses in Limassol, Nicosia, Larnaca and Paphos can show up on Google Maps: profile, reviews, listings and location pages.",
    answer: "To rank on Google Maps in Cyprus, verify your Google Business Profile, fill in every detail, choose the most specific category, collect genuine reviews and reply to them. Google ranks local results mainly on relevance, distance and prominence, and nobody can pay for a better local position.",
    sections: [
      { h: "What decides your place on the map?", p: ["Google names three factors. Relevance is how well your profile matches the search. Distance is how far you are from the person searching. Prominence is how well known you are, which includes links to your site and reviews."] },
      { h: "What should your profile contain?", p: ["Complete information helps Google match you to searches."], list: ["The same business name, address and phone number you use everywhere else", "The most specific main category for what you sell", "Opening hours, including holidays", "Each service you offer", "Real photos of your premises and work"] },
      { h: "How do reviews help?", p: ["Ask every customer in the same simple way, and answer each review, including the poor ones. Do not buy reviews or offer anything in return for them, which breaks Google's rules."] },
      { h: "Do you need a page for each city?", p: ["Only for places you really serve, and only with something true to say about your work there: who you serve, how you reach them and what it costs. Pages that repeat one text with the city name changed can be treated as spam."] },
      { h: "Which language should you use?", p: ["The one your customers search in. In Limassol that is often English, Greek or Russian. A Paphos business selling to visitors and a Nicosia firm selling to local companies may need different pages."] },
    ],
    sources: [{ t: "Google Business Profile Help: how to improve your local ranking on Google", u: "https://support.google.com/business/answer/7091" }],
    faqs: [{ q: "Can I pay Google to rank higher on Maps?", a: "No. Google states there is no way to request or pay for a better local ranking. Ads are separate and are marked as ads." }, { q: "Can a business with no shop appear on Maps?", a: "It needs to meet customers in person, at its premises or theirs. An online-only business is not eligible for a Business Profile." }],
    links: ["local-seo", "conversion", "digital-pr"],
  },
  {
    slug: "greek-english-russian-seo", title: "Greek, English and Russian SEO in Cyprus", h1: "SEO in Greek, English and Russian for Cyprus", minutes: 3,
    description: "Which languages your Cyprus website needs, how to set up Greek, English and Russian pages so Google shows the right one, and what to avoid.",
    answer: "A Cyprus website needs a language only if buyers use it. Give each language its own address, write it for those readers instead of relying on machine translation, and tell Google which pages are versions of each other with hreflang. Start with the language that already brings customers.",
    sections: [
      { h: "Which languages do you need?", p: ["Look at your past customers, your enquiries and the searches in Google Search Console. A developer selling to overseas buyers, a clinic serving local families and a software company selling worldwide will each get a different answer."] },
      { h: "How should the pages be set up?", p: ["Google advises a separate address for each language version, not one address that changes with a cookie or browser setting."], list: ["One folder per language, such as /el/ and /ru/", "Each page written fully in one language", "hreflang links between the versions of a page", "A visible way to switch language"] },
      { h: "Should you translate or write again?", p: ["People in different languages often ask different questions. Start from what each group searches for, then write the page. A fluent reader should check every page before it is published."] },
    ],
    sources: [{ t: "Google Search Central: managing multi-regional and multilingual sites", u: "https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites" }],
    faqs: [{ q: "Is English enough in Cyprus?", a: "It can be, if your buyers search in English. If local customers search in Greek, an English page will usually miss them." }, { q: "Can I use automatic translation?", a: "Use it as a draft at most. Publishing many unchecked machine translations adds pages that help nobody." }],
    links: ["content-strategy", "technical-seo", "local-seo"],
  },
];

export const homeFaqs: Faq[] = [
  { q: "What does Visible do?", a: "Visible is an SEO agency in Limassol, Cyprus, that gets companies found and recommended on Google and by AI engines such as ChatGPT, Gemini and Perplexity. The aim is more customers. The work comes in 7 services, from technical SEO and local SEO to digital PR and measurement." },
  { q: "How does a company get recommended by AI?", a: "Visible works on the 3 things an AI engine needs before it names a company: a website its crawler can read, clear facts worth quoting, and independent sources that confirm them. No agency can guarantee a mention, so we track the same buyer questions over time and report who gets named." },
  { q: "What is GEO?", a: "GEO stands for generative engine optimisation. It is the work of getting your company named or cited inside answers written by AI. SEO earns a place in a list. GEO earns a place in the answer." },
  { q: "How long does SEO take?", a: "Technical fixes can count within weeks, once Google crawls the page again. New content and authority usually need several months. We agree on early signs to watch, so you do not have to wait in the dark." },
  { q: "Can you guarantee first place on Google?", a: "No. Google itself says no one can. We commit to the work, the evidence behind it and a monthly report that ties it to enquiries." },
  { q: "What does it cost?", a: "Visible gives you a fixed price in writing before any work begins. The price depends on how many pages matter, how strong your competitors are and how much your own team can do. We start with an audit and send a written scope." },
  { q: "Is the audit really free?", a: "The Visible audit is free and runs 45 tests on your website while you watch. It shows your score and your 3 biggest fixes, with no account and no email address. For the full report, write to us and we will go through it with you." },
  { q: "Which companies is Visible for?", a: "Visible focuses on companies in 5 sectors: real estate, fintech and FX, shipping, hospitality and B2B software. People in Limassol search in 3 languages, English, Greek and Russian, and we plan for the ones your customers use." },
  { q: "Do you work with regulated companies?", a: "Yes. For CySEC-regulated firms and other supervised sectors, your compliance team approves each page before it is published." },
];
export const bySlug = <T extends { slug: string }>(xs: T[], slug: string) => xs.find((x) => x.slug === slug);

/** The page for people who search "SEO Cyprus". */
export const cyprus = {
  slug: "seo-cyprus", title: "SEO Services in Cyprus", h1: "SEO services in Cyprus", updated: "2026-12-30",
  description: "SEO company in Limassol for businesses across Cyprus: technical SEO, local SEO, content, link building and AI search. Free website audit.",
  answer: "SEO in Cyprus is the work of getting a company found when buyers here or abroad search for what it sells, on Google, on Google Maps and in AI answers. Visible is an SEO company in Limassol that does that work for businesses across the island, at a fixed price agreed in writing.",
  sections: [
    { h: "What do our SEO services include?", p: ["Most companies need two or three of these. A free SEO audit shows which."], list: ["Technical SEO: crawling, indexing, speed and structured data", "Local SEO: Google Business Profile, Google Maps and Cyprus directories", "SEO content writing: pages that answer what buyers ask", "Link building through digital PR, with no bought links", "AI SEO (GEO): being named by ChatGPT, Gemini and Perplexity", "Conversion: turning search visitors into enquiries", "SEO reporting: enquiries and cost per lead, every month"] },
    { h: "Where in Cyprus do we work?", p: ["We are based in Limassol and take on businesses in Nicosia, Larnaca, Paphos, Famagusta and the rest of the island. The work and the reports are handled in writing, so where you are does not slow it down.", "For local searches, your own location still counts. A Nicosia clinic and a Paphos hotel need different pages, listings and reviews."] },
    { h: "Who is it for?", p: ["Companies whose customers look them up before buying: property developers and estate agencies, CySEC-regulated fintech and forex firms, shipping and maritime companies, hotels and restaurants, B2B software companies, and local service businesses that want to show on the map."] },
    { h: "Which languages do your customers search in?", p: ["Cyprus buyers search in Greek, English and Russian. Each language that matters gets its own pages, so Google can show the right one."] },
    { h: "How does it work?", p: ["It runs in three steps."], list: ["Send us your website, or run the free audit.", "We reply with a plan and a fixed price.", "We do the work and report every month."] },
    { h: "Can you get us to number one on Google?", p: ["No company can promise that, and Google says so. What we can do is fix what holds your site back, publish better answers than the pages now ranking, earn real mentions and show you each month what changed."] },
  ],
  faqs: [
    { q: "What does an SEO company in Cyprus do?", a: "It makes your website readable to search engines, writes the pages buyers are searching for, keeps your map listing accurate, earns links and mentions from trusted sites and reports the enquiries that result." },
    { q: "How much do SEO services cost in Cyprus?", a: "It depends on how many pages matter, how strong your competitors are and how much your own team can do. Visible gives a fixed price in writing before any work begins." },
    { q: "How long before SEO brings results?", a: "Technical fixes can count within weeks. New content and reputation usually need several months." },
    { q: "Do you work outside Limassol?", a: "Yes. We take on businesses across Cyprus, including Nicosia, Larnaca and Paphos, and with Cyprus companies that sell abroad." },
    { q: "Is there a free SEO audit?", a: "Yes. It runs 45 tests on your website while you watch and shows your score and your 3 biggest fixes, with no account and no email address." },
  ],
};

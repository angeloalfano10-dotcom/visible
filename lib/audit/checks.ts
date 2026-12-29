import * as cheerio from "cheerio";
import { AuditError, fetchPublic, type Fetched } from "./fetch.ts";
import { AI_BOTS, isAllowed, parseRobots } from "./robots.ts";
import { rate as total } from "./score.ts";
import type { AuditEvent, Check, Facts, Report, Status, Tech } from "./types.ts";

type Page = {
  url: string; title: string; description: string; h1: string[]; h2: string[]; h3: number;
  text: string; words: number; schemaTypes: string[]; schemaErrors: number; hasSameAs: boolean; links: string[];
  outline: Tech["outline"]; passages: Tech["passages"]; nodes: Record<string, unknown>[];
};

const FIGURE = /(?:€|\$|£)\s?\d[\d,.]*|\b\d+(?:[.,]\d+)?\s?(?:%|years?|clients?|projects?|m²|sqm|km|employees|properties|rooms|countries|days?|months?|hours?|minutes?)/i;
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const quote = (s: string, n = 90) => `"${s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s}"`;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

function readPage(res: Fetched): Page {
  const $ = cheerio.load(res.body);
  const schemaTypes = new Set<string>();
  let schemaErrors = 0;
  let hasSameAs = false;
  const nodes: Record<string, unknown>[] = [];
  const walk = (node: unknown, depth = 0) => {
    if (depth > 12 || !node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach((n) => walk(n, depth + 1));
    const o = node as Record<string, unknown>;
    for (const t of [o["@type"]].flat()) if (typeof t === "string") schemaTypes.add(t.replace(/^https?:\/\/schema\.org\//, ""));
    if (o["@type"]) nodes.push(o);
    if (o.sameAs) hasSameAs = true;
    Object.values(o).forEach((v) => walk(v, depth + 1));
  };
  $('script[type="application/ld+json"]').each((_, el) => {
    try { walk(JSON.parse($(el).text())); } catch { schemaErrors++; }
  });
  $("[itemtype]").each((_, el) => { schemaTypes.add(($(el).attr("itemtype") ?? "").split("/").pop() ?? ""); });

  const base = new URL(res.url);
  const links = new Set<string>();
  $("a[href]").each((_, el) => {
    try {
      const u = new URL($(el).attr("href")!, base);
      u.hash = "";
      if (u.host === base.host && u.protocol.startsWith("http") && !/\.(pdf|jpe?g|png|webp|svg|zip|mp4|docx?)$/i.test(u.pathname)) links.add(u.href);
    } catch { /* malformed href */ }
  });
  const title = clean($("head title").first().text());
  const description = clean($('meta[name="description" i]').attr("content") ?? "");
  const heads = (tag: string) => $(tag).map((_, el) => clean($(el).text())).get().filter(Boolean);
  const h1 = heads("h1"), h2 = heads("h2"), h3 = heads("h3").length;
  $("script,style,noscript,template,svg,iframe").remove();
  const outline = $("h1,h2,h3,h4").map((_, el) => ({ level: Number(el.tagName[1]), text: clean($(el).text()).slice(0, 110) })).get().filter((h) => h.text).slice(0, 60);
  // Paragraphs an engine could lift out whole: the right length, and saying something checkable or defining something.
  const site = title.split(/[|:\-\u2013\u2014]/).pop()!.trim().toLowerCase(), seen = new Set<string>();
  const passages = $("p,dd,li,blockquote").filter((_, el) => !$(el).closest("nav,footer,header,form,aside").length && !$(el).find("p,li").length).map((_, el) => clean($(el).text())).get().flatMap((t) => {
    const n = t.split(" ").length;
    if (n < 18 || n > 90 || seen.has(t) || !/[.!?]$/.test(t)) return [];
    seen.add(t);
    const why = [FIGURE.test(t) && "has a figure", /\b(?:is|are|means|offers|provides)\b/i.test(t.split(" ").slice(0, 8).join(" ")) && "opens with a statement", site.length > 2 && t.toLowerCase().includes(site) && "names the business", n >= 25 && n <= 65 && "is an easy length to quote"].filter(Boolean) as string[];
    return why.length > 1 ? [{ text: t.slice(0, 420), words: n, page: base.pathname, why }] : [];
  });
  // Block tags carry no whitespace of their own, so words would otherwise fuse.
  $("p,div,li,h1,h2,h3,h4,td,th,br,section,a,span,button").each((_, el) => { $(el).append(" "); });
  const text = clean($("body").text());
  return { url: res.url, title, description, h1, h2, h3, text, words: text ? text.split(" ").length : 0,
    schemaTypes: [...schemaTypes].filter(Boolean), schemaErrors, hasSameAs, links: [...links], outline, passages, nodes };
}

const PRIORITY = /(service|about|solution|product|propert|project|treatment|menu|room|contact|pricing|faq|expert|practice|what-we-do|company)/i;

export async function runAudit(start: URL, emit: (e: AuditEvent) => void): Promise<{ report: Report; pages: Page[] }> {
  const step = (text: string) => emit({ type: "step", text });
  const checks: Check[] = [];
  const add = (c: Check) => {
    checks.push(c);
    emit({ type: "found", text: c.title, status: c.status, category: c.category, evidence: c.evidence });
  };
  const rate = (ok: boolean, meh = false): Status => (ok ? "pass" : meh ? "warn" : "fail");

  step(`Opening ${start.host}`);
  const home = await fetchPublic(start);
  if (home.status === 401 || home.status === 403 || home.status === 429)
    throw new AuditError(`${start.host} turned our reader away (HTTP ${home.status}). Its firewall may be doing the same to AI crawlers, which is worth checking.`);
  if (home.status >= 400) throw new AuditError(`${start.host} returned an error page (HTTP ${home.status}).`);
  if (home.headers["content-type"] && !/html/i.test(home.headers["content-type"])) throw new AuditError("That address is a file, not a web page. Try the home page.");

  const $ = cheerio.load(home.body);
  const page = readPage(home);
  const final = new URL(home.url);
  const origin = final.origin;
  const attr = (sel: string, a = "content") => clean($(sel).first().attr(a) ?? "");

  step("Reading robots.txt, the sitemap and llms.txt");
  const soft = (path: string) => fetchPublic(new URL(path, origin), { timeout: 6000, maxBytes: 1_500_000 }).catch(() => null);
  const secureProbe = final.protocol === "https:"
    ? fetchPublic(new URL(`http://${final.host}/`), { timeout: 5000, maxBytes: 60_000 }).catch(() => null) : Promise.resolve(null);
  const candidates = page.links.filter((l) => { const u = new URL(l); return u.pathname !== final.pathname && !u.search; });
  const inner = [...candidates.filter((l) => PRIORITY.test(new URL(l).pathname)), ...candidates.filter((l) => !PRIORITY.test(new URL(l).pathname))].slice(0, 9);
  const pagesJob = Promise.all(inner.map((l) => fetchPublic(new URL(l), { timeout: 7000, maxBytes: 1_500_000 }).catch(() => null)));
  // Our own name plus the crawler's, so firewalls that filter by name react as they would to it and logs still show who asked.
  const doorJob = Promise.all(AI_BOTS.map((b) => fetchPublic(new URL(final.href), { timeout: 6000, maxBytes: 20_000, agent: `Mozilla/5.0 (compatible; VisibleAudit/1.0; access test for ${b.name})` }).then((r) => r.status, () => null)));
  const missingJob = soft(`/visible-audit-${Math.random().toString(36).slice(2, 10)}`);
  const twin = final.host.startsWith("www.") ? final.host.slice(4) : `www.${final.host}`;
  const twinJob = twin.split(".").length > 4 ? Promise.resolve(null) : fetchPublic(new URL(`${final.protocol}//${twin}/`), { timeout: 5000, maxBytes: 60_000 }).catch(() => null);
  const spare = page.links.filter((l) => !inner.includes(l) && new URL(l).pathname !== final.pathname).slice(0, 12);
  const linkJob = Promise.all(spare.map((l) => fetchPublic(new URL(l), { timeout: 6000, maxBytes: 4_000 }).then((r) => ({ path: new URL(l).pathname, status: r.status }), () => null)));
  const [robotsRes, llmsRes, probe] = await Promise.all([soft("/robots.txt"), soft("/llms.txt"), secureProbe]);

  const isText = (r: Fetched | null) => !!r && r.status === 200 && !/^\s*</.test(r.body);
  const robots = parseRobots(isText(robotsRes) ? robotsRes!.body : "");
  const path = final.pathname || "/";
  const bots = AI_BOTS.map((b) => ({ name: b.name, owner: b.owner, core: b.core, allowed: isAllowed(robots, b.name, path) }));

  step("Knocking at the server as each AI crawler");
  const door = await doorJob;
  const mapUrl = robots.sitemaps[0];
  let map: Fetched | null = null;
  if (mapUrl) try { map = await fetchPublic(new URL(mapUrl, origin), { timeout: 6000 }); } catch { map = null; }
  if (!map || map.status !== 200) map = await soft("/sitemap.xml");
  const mapOk = !!map && map.status === 200 && /<(urlset|sitemapindex)/i.test(map.body);
  const mapCount = mapOk ? (map!.body.match(/<loc>/gi) ?? []).length : 0;

  /* ACCESS */
  const blockedCore = bots.filter((b) => b.core && !b.allowed);
  add({ id: "bots", category: "access", weight: 3, status: rate(!blockedCore.length),
    title: blockedCore.length ? `${plural(blockedCore.length, "search crawler is", "search crawlers are")} blocked` : "Search and AI crawlers are allowed in",
    evidence: blockedCore.length ? `robots.txt blocks ${blockedCore.map((b) => `${b.name} (${b.owner})`).join(", ")}.` : `robots.txt lets in ${bots.filter((b) => b.core).map((b) => b.name).join(", ")}.`,
    why: "A blocked crawler cannot read the page, so that engine cannot quote it.",
    fix: "Remove the rule for these crawlers in robots.txt, unless the block is a deliberate policy.",
    code: blockedCore.map((b) => `User-agent: ${b.name}\nAllow: /`).join("\n\n") || undefined });

  const turned = bots.filter((_, i) => door[i] !== null && [401, 403, 406, 429, 503].includes(door[i]!));
  const answered = door.filter((d) => d !== null).length;
  add({ id: "door", category: "access", weight: 3, status: rate(!turned.length, !turned.some((b) => b.core)),
    title: turned.length ? `The server turns away ${plural(turned.length, "crawler name")}` : "The server opens for every crawler name",
    evidence: turned.length ? `It refused ${turned.map((b) => `${b.name} (HTTP ${door[bots.indexOf(b)]})`).join(", ")}, and let our normal visit in.` : `${answered} of ${bots.length} test visits were answered, none refused.`,
    why: "A firewall can block AI crawlers even when robots.txt invites them. The owner rarely knows.",
    fix: "In your firewall or CDN bot settings, allow the search crawlers you want to be quoted by. Cloudflare has its own switch for AI bots." });
  add({ id: "redirects", category: "access", weight: 1, status: rate(home.hops.length <= 1, home.hops.length === 2),
    title: home.hops.length > 1 ? `Visitors pass ${home.hops.length} redirects before the page` : "No redirect chain on the way in",
    evidence: home.hops.length ? `${[...home.hops, home.url].join(" → ").slice(0, 300)}` : "The address answers directly.",
    why: "Each hop costs time, and crawlers give up on long chains.", fix: "Send every old address straight to the final one in a single 301." });

  const robotsMeta = `${attr('meta[name="robots" i]')} ${attr('meta[name="googlebot" i]')} ${home.headers["x-robots-tag"] ?? ""}`.toLowerCase();
  const noindex = /noindex|\bnone\b/.test(robotsMeta);
  add({ id: "noindex", category: "access", weight: 3, status: rate(!noindex),
    title: noindex ? "This page tells search engines to leave it out" : "The page may be indexed",
    evidence: noindex ? `A robots directive reads ${quote(robotsMeta.trim())}.` : "No noindex directive in the HTML or the response headers.",
    why: "A noindex page does not appear in Google at all.", fix: "Remove the noindex directive from this page." });

  const thin = page.words < 120;
  const scripts = $("script[src]").length;
  add({ id: "render", category: "access", weight: 3, status: rate(!thin, page.words >= 50),
    title: thin ? "Little text exists before JavaScript runs" : "The text is in the HTML",
    evidence: `${plural(page.words, "word")} found in the raw HTML, alongside ${plural(scripts, "external script")}.`,
    why: "Many AI crawlers do not run JavaScript. Text that arrives later may never be read.",
    fix: "Render the main text on the server, so it is in the first HTML response." });

  const nosnippet = /nosnippet|max-snippet:\s*0/.test(robotsMeta);
  add({ id: "snippet", category: "access", weight: 2, status: rate(!nosnippet),
    title: nosnippet ? "Quoting is switched off" : "Engines may quote the page",
    evidence: nosnippet ? "A nosnippet rule is set on this page." : "No nosnippet or max-snippet limit found.",
    why: "Google does not quote nosnippet pages in results or in AI Overviews.", fix: "Remove the nosnippet or max-snippet:0 directive." });

  /* INDEXING */
  const tl = page.title.length;
  add({ id: "title", category: "indexing", weight: 3, status: rate(tl >= 25 && tl <= 65, tl > 0),
    title: !tl ? "The page has no title" : tl < 25 ? "The title is too short to say much" : tl > 65 ? "The title is long enough to be cut off" : "The title is a sensible length",
    evidence: tl ? `${quote(page.title)} is ${plural(tl, "character")}.` : "No <title> tag was found.",
    why: "The title is the headline people read in search results before choosing who to visit.",
    fix: "Write 30 to 60 characters: what you sell, where, then your name." });
  const dl = page.description.length;
  add({ id: "description", category: "indexing", weight: 2, status: rate(dl >= 70 && dl <= 165, dl > 0),
    title: !dl ? "There is no meta description" : dl < 70 ? "The meta description is thin" : dl > 165 ? "The meta description will be cut off" : "The meta description is a sensible length",
    evidence: dl ? `${quote(page.description, 120)} is ${plural(dl, "character")}.` : "No meta description tag was found.",
    why: "It is your sales line in the search result. Without one, Google picks a sentence for you.",
    fix: "Write 120 to 155 characters: the offer, the proof, the next step." });
  const canonical = attr('link[rel="canonical" i]', "href");
  let canonicalOff = false;
  try { canonicalOff = !!canonical && new URL(canonical, final).host.replace(/^www\./, "") !== final.host.replace(/^www\./, ""); } catch { canonicalOff = true; }
  add({ id: "canonical", category: "indexing", weight: canonicalOff ? 3 : 2, status: rate(!!canonical && !canonicalOff, !canonicalOff),
    title: canonicalOff ? "The canonical tag points to another site" : canonical ? "A canonical address is set" : "No canonical address is set",
    evidence: canonical ? `Canonical: ${canonical.slice(0, 140)}` : "No canonical link tag was found.",
    why: "It tells engines which copy of a page should collect the ranking.", fix: "Add a canonical tag that points to the page's own clean address.",
    code: `<link rel="canonical" href="${final.origin}${final.pathname}">` });
  add({ id: "sitemap", category: "indexing", weight: 2, status: rate(mapOk),
    title: mapOk ? "A sitemap is available" : "No working sitemap was found",
    evidence: mapOk ? `${map!.url} lists ${plural(mapCount, "entry", "entries")}.` : "Nothing valid in robots.txt or at /sitemap.xml.",
    why: "A sitemap helps engines find new and deep pages sooner.", fix: "Publish an XML sitemap and name it in robots.txt.",
    code: `Sitemap: ${origin}/sitemap.xml` });
  const lang = clean($("html").attr("lang") ?? "");
  add({ id: "lang", category: "indexing", weight: 1, status: rate(!!lang), title: lang ? "The page language is declared" : "The page language is not declared",
    evidence: lang ? `lang="${lang.slice(0, 20)}"` : "The <html> tag has no lang attribute.", why: "In a market that searches in Greek, English and Russian, engines need to know which one this is.",
    fix: "Set the language on the <html> tag.", code: '<html lang="en">' });

  const langs = $('link[rel="alternate" i][hreflang]').map((_, el) => ({ l: ($(el).attr("hreflang") ?? "").toLowerCase(), h: $(el).attr("href") ?? "" })).get();
  const badLang = langs.filter((x) => !/^(x-default|[a-z]{2,3}(-[a-z0-9]{2,4}){0,2})$/.test(x.l) || !/^https?:/.test(x.h));
  add({ id: "hreflang", category: "indexing", weight: langs.length ? 1 : 0, status: rate(!badLang.length, badLang.length < langs.length),
    title: badLang.length ? "Some language links are written wrongly" : langs.length ? "Language versions are linked" : "One language version, nothing to link (not scored)",
    evidence: langs.length ? `hreflang: ${langs.slice(0, 8).map((x) => x.l).join(", ")}.${badLang.length ? ` Wrong: ${badLang.slice(0, 3).map((x) => `${x.l || "empty"} ${x.h}`.slice(0, 80)).join(", ")}.` : ""}` : "No hreflang tags were found.",
    why: "They stop the Greek page from appearing to people who search in English.", fix: "Use valid language codes and full https addresses, and link every version to every other." });
  const missing = await missingJob;
  add({ id: "soft404", category: "indexing", weight: missing ? 2 : 0, status: rate(!missing || missing.status === 404 || missing.status === 410),
    title: !missing ? "The missing page test got no answer (not scored)" : missing.status >= 400 ? "Missing pages are reported as missing" : "Missing pages pretend to exist",
    evidence: missing ? `An address that cannot exist answered HTTP ${missing.status}.` : "The request timed out.",
    why: "If every wrong address answers 200, engines waste their visits on empty pages.", fix: "Return a real 404 status for addresses that do not exist." });
  const twinRes = await twinJob, split = !!twinRes && twinRes.status === 200 && new URL(twinRes.url).host !== final.host;
  add({ id: "host", category: "indexing", weight: 2, status: rate(!split, !!canonical),
    title: split ? "The site opens at two addresses" : "The site has one main address",
    evidence: split ? `${final.host} and ${new URL(twinRes!.url).host} both answer with a page.` : twinRes ? `${twin} leads to ${final.host}.` : `${twin} does not open a second copy.`,
    why: "Two copies share the links and trust that one should collect.", fix: `Redirect ${twin} to ${final.host} with a 301.` });

  /* CONTENT */
  add({ id: "h1", category: "content", weight: 2, status: rate(page.h1.length === 1, page.h1.length > 1),
    title: !page.h1.length ? "There is no main heading" : page.h1.length > 1 ? `There are ${page.h1.length} main headings` : "There is one main heading",
    evidence: page.h1.length ? page.h1.slice(0, 3).map((h) => quote(h, 70)).join(", ") : "No H1 with text was found.",
    why: "The H1 tells readers and machines what the page is about.", fix: "Use one H1 that names the service and the place." });
  add({ id: "depth", category: "content", weight: 3, status: rate(page.words >= 400, page.words >= 200),
    title: page.words >= 400 ? "The page has enough text to work with" : "The page says very little",
    evidence: `${plural(page.words, "word")} on the page.`,
    why: "An engine can only quote facts that are written down.", fix: "State who you serve, what you do, how it works, what it costs or depends on, and where you operate." });
  const subheads = page.h2.length + page.h3;
  add({ id: "headings", category: "content", weight: 1, status: rate(page.h2.length >= 3, page.h2.length > 0),
    title: page.h2.length >= 3 ? "Subheadings break up the page" : "The page has few subheadings", evidence: `${plural(page.h2.length, "H2")}, ${plural(subheads, "subheading")} in total.`,
    why: "Headings help readers and engines find the part that answers their question.", fix: "Give each topic its own H2, phrased the way a buyer would ask about it." });
  const imgs = $("img").length, noAlt = $("img:not([alt])").length;
  add({ id: "alt", category: "content", weight: 1, status: rate(noAlt === 0, noAlt / Math.max(imgs, 1) < 0.3),
    title: noAlt ? `${plural(noAlt, "image has", "images have")} no alt text` : "Images carry alt attributes", evidence: `${plural(imgs, "image")} on the page, ${noAlt} without an alt attribute.`,
    why: "Alt text is how search engines and screen readers see a picture.", fix: "Describe each meaningful image in one short sentence. Use an empty alt for decoration." });
  add({ id: "links", category: "content", weight: 1, status: rate(page.links.length >= 8, page.links.length >= 3),
    title: page.links.length >= 8 ? "The page links into the site" : "Few links lead deeper into the site", evidence: `${plural(page.links.length, "internal page")} linked from here.`,
    why: "Pages that nothing links to are found late, or never.", fix: "Link to every core service and location page from the home page." });

  /* STRUCTURE */
  step(inner.length ? `Reading ${plural(inner.length, "more page")}` : "Checking structured data");
  const others = (await pagesJob).filter((r): r is Fetched => !!r && r.status === 200 && /html/i.test(r.headers["content-type"] ?? "html")).filter((r, i, a) => r.url !== home.url && a.findIndex((x) => x.url === r.url) === i).map(readPage);
  const pages = [page, ...others];
  const same_ = (get: (p: Page) => string) => { const seen = new Map<string, Page[]>(); for (const p of pages) if (get(p)) seen.set(get(p), [...(seen.get(get(p)) ?? []), p]); return [...seen.values()].filter((g) => new Set(g.map((p) => p.url)).size > 1); };
  const dupes = [...same_((p) => p.title), ...same_((p) => p.description)], where = (p: Page) => new URL(p.url).pathname;
  add({ id: "dupes", category: "indexing", weight: pages.length > 1 ? 2 : 0, status: rate(!dupes.length, dupes.length === 1),
    title: dupes.length ? "Several pages share the same title or description" : pages.length > 1 ? "Each page has its own title and description" : "Only one page was read, so repeats were not checked",
    evidence: dupes.length ? dupes.slice(0, 2).map((g) => `Shared by ${g.slice(0, 4).map(where).join(", ")}`).join(". ") + "." : `${plural(pages.length, "page")} compared.`,
    why: "Pages that look the same compete with each other, and Google picks one for you.", fix: "Write one title and one description per page, naming what only that page offers." });
  const skips = page.outline.filter((h, i, a) => i > 0 && h.level > a[i - 1].level + 1);
  add({ id: "outline", category: "content", weight: 1, status: rate(!skips.length, skips.length < 3), title: skips.length ? `${plural(skips.length, "heading skips", "headings skip")} a level` : "Headings follow a clean order",
    evidence: skips.length ? `For example ${quote(skips[0].text, 60)} jumps to H${skips[0].level}.` : `${plural(page.outline.length, "heading")} read in order.`, why: "Machines build a table of contents from heading levels. A skipped level breaks it.", fix: "Go down one level at a time: H1, then H2, then H3. Use CSS for size." });
  const tested = await linkJob, raw = await pagesJob;
  const statuses = [...tested, ...raw.map((r, i) => r && { path: new URL(inner[i]).pathname, status: r.status })].filter((x): x is { path: string; status: number } => !!x);
  const broken = statuses.filter((x) => x.status === 404 || x.status === 410 || x.status >= 500);
  add({ id: "broken", category: "content", weight: statuses.length ? 2 : 0, status: rate(!broken.length, broken.length === 1), title: broken.length ? `${plural(broken.length, "link leads", "links lead")} to an error` : "The links we tested all work",
    evidence: broken.length ? broken.slice(0, 5).map((b) => `${b.path} (HTTP ${b.status})`).join(", ") + "." : `${plural(statuses.length, "internal link")} opened from this page.`, why: "A dead link ends the visit, for a buyer and for a crawler.", fix: "Point each one at a live page, or redirect the old address." });
  const types = [...new Set(pages.flatMap((p) => p.schemaTypes))];
  const ORG = /Organization|LocalBusiness|Corporation|RealEstateAgent|LegalService|Hotel|Restaurant|Dentist|Physician|FinancialService|Store|ProfessionalService|MedicalBusiness|LodgingBusiness/;
  const org = types.some((t) => ORG.test(t));
  const schemaErrors = pages.reduce((n, p) => n + p.schemaErrors, 0);
  add({ id: "schema", category: "structure", weight: 3, status: rate(org, types.length > 0),
    title: org ? "The business is described in structured data" : types.length ? "Structured data exists, but not for the business" : "There is no structured data",
    evidence: types.length ? `Types found: ${types.slice(0, 10).join(", ")}.` : `None on the ${plural(pages.length, "page")} we read.`,
    why: "It states your name, place and services without guesswork, and makes pages eligible for rich results. Google does not require it for AI answers.", fix: "Add Organization or LocalBusiness JSON-LD to the home page.",
    code: `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Your registered name", url: origin, logo: `${origin}/logo.png`, address: { "@type": "PostalAddress", addressLocality: "Limassol", addressCountry: "CY" }, sameAs: ["https://www.linkedin.com/company/your-company"] }, null, 2)}\n</script>` });
  const orgsOn = (p: Page) => p.nodes.filter((n) => [n["@type"]].flat().some((t) => typeof t === "string" && ORG.test(t))).sort((a, b) => Object.keys(b).length - Object.keys(a).length);
  const orgNode = orgsOn(page)[0] ?? pages.flatMap(orgsOn)[0];
  const lacks = ["name", "url", "logo", "address", "telephone", "sameAs"].filter((k) => !orgNode?.[k]);
  add({ id: "schema-full", category: "structure", weight: orgNode ? 2 : 0, status: rate(!orgNode || lacks.length <= 1, lacks.length <= 4), title: !orgNode ? "No business record to check (not scored)" : lacks.length ? `The business record lacks ${plural(lacks.length, "field")}` : "The business record is complete",
    evidence: orgNode ? (lacks.length ? `Missing: ${lacks.join(", ")}.` : "name, url, logo, address, telephone and sameAs are all present.") : "There is no Organization or LocalBusiness node.", why: "These fields are how an engine matches your site to your map listing and registry entry.", fix: "Add the missing fields to your Organization or LocalBusiness record." });
  add({ id: "schema-broken", category: "structure", weight: types.length || schemaErrors ? 2 : 0, status: rate(!schemaErrors), title: schemaErrors ? "Some structured data is broken" : types.length ? "Structured data has no syntax errors" : "No structured data to check (not scored)", evidence: schemaErrors ? `${plural(schemaErrors, "JSON-LD block")} could not be parsed.` : `${plural(pages.length, "page")} parsed.`, why: "Engines discard a block with a syntax error.", fix: "Validate the JSON and correct the syntax." });
  const og = ["og:title", "og:description", "og:image"].filter((p) => !attr(`meta[property="${p}"]`));
  add({ id: "og", category: "structure", weight: 1, status: rate(!og.length, og.length < 3), title: og.length ? "Shared links will look incomplete" : "Shared links have a title, text and image",
    evidence: og.length ? `Missing: ${og.join(", ")}.` : "og:title, og:description and og:image are all set.", why: "This is the preview people see in WhatsApp, Viber and LinkedIn.", fix: "Add the missing Open Graph tags." });
  const landmarks = ["main", "header", "footer", "nav"].filter((t) => $(t).length);
  add({ id: "landmarks", category: "structure", weight: 1, status: rate(landmarks.includes("main") && landmarks.length >= 3, landmarks.length > 0),
    title: landmarks.includes("main") ? "The main content is marked" : "The main content is not marked", evidence: landmarks.length ? `Found: ${landmarks.map((l) => `<${l}>`).join(", ")}.` : "No semantic landmarks found.",
    why: "Landmarks help a parser separate your content from menus and footers.", fix: "Wrap the page content in one <main> element." });

  /* AI ANSWERS */
  const all = pages.map((p) => p.text).join(" ");
  const qHeads = pages.flatMap((p) => [...p.h1, ...p.h2]).filter((h) => /\?\s*$/.test(h) || /^(how|what|why|when|where|who|which|can|do|does|is|are)\b/i.test(h));
  add({ id: "questions", category: "answers", weight: 2, status: rate(qHeads.length >= 3, qHeads.length > 0),
    title: qHeads.length >= 3 ? "Buyer questions appear as headings" : qHeads.length ? "Few buyer questions are answered directly" : "No buyer question is answered directly",
    evidence: qHeads.length ? `Found: ${qHeads.slice(0, 3).map((h) => quote(h, 60)).join(", ")}.` : `No question headings across ${plural(pages.length, "page")}.`,
    why: "People ask AI engines full questions. A page that asks and answers the same one is easy to cite.", fix: "Add the five questions your sales team hears most, each with a two-sentence answer first." });
  const figures = (all.match(/(?:€|\$|£)\s?\d[\d,.]*|\b\d+(?:[.,]\d+)?\s?(?:%|years?|clients?|projects?|m²|sqm|km|employees|properties|rooms|countries)/gi) ?? []).length;
  add({ id: "figures", category: "answers", weight: 2, status: rate(figures >= 6, figures >= 2),
    title: figures >= 6 ? "The text contains checkable figures" : "The text has few checkable figures", evidence: `${plural(figures, "concrete figure")} across ${plural(pages.length, "page")}.`,
    why: "Specific facts give an engine a reason to quote you and not a competitor.", fix: "Replace adjectives with numbers: years, volumes, prices, timelines, licence numbers." });
  const passages = pages.flatMap((p) => p.passages).filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i).sort((a, b) => b.why.length - a.why.length);
  add({ id: "passages", category: "answers", weight: 3, status: rate(passages.length >= 6, passages.length >= 2), title: passages.length >= 6 ? "Several passages are ready to be quoted" : passages.length ? `Only ${plural(passages.length, "passage is", "passages are")} ready to be quoted` : "No passage is ready to be quoted",
    evidence: passages.length ? `Best one: ${quote(passages[0].text, 130)}` : `No paragraph on ${plural(pages.length, "page")} states a fact in 18 to 90 words.`, why: "AI engines lift short passages that make sense on their own. Slogans and long blocks are skipped.", fix: "Open each key section with two or three sentences that name the business, state the fact and include a number." });
  const llms = isText(llmsRes);
  add({ id: "llms", category: "answers", weight: 0, status: "pass", title: llms ? "An llms.txt file is published (not scored)" : "No llms.txt file, which is fine",
    evidence: llms ? `${origin}/llms.txt is live.` : "Nothing found at /llms.txt.", why: "Google says it ignores this file, so it does not affect your score. Some other AI tools may read it.", fix: "Publish a short markdown summary of the business and its key pages." });
  const dated = $("time[datetime]").length > 0 || /"date(Modified|Published)"/.test(home.body) || !!attr('meta[property="article:modified_time"]');
  add({ id: "fresh", category: "answers", weight: 1, status: dated ? "pass" : "warn", title: dated ? "The page carries a date" : "Nothing shows when this was updated", evidence: dated ? "A machine-readable date was found." : "No date in the HTML or structured data.",
    why: "Engines weigh how current a source is, above all for prices and regulation.", fix: "Show a last-updated date on pages whose facts change." });

  /* TRUST */
  const https_ = final.protocol === "https:";
  const upgrades = !probe || new URL(probe.url).protocol === "https:";
  add({ id: "https", category: "trust", weight: 3, status: rate(https_ && upgrades, https_), title: !https_ ? "The site is not secure" : upgrades ? "The site is served over HTTPS" : "The insecure version still opens",
    evidence: !https_ ? `${final.href} loads over plain HTTP.` : upgrades ? "Secure, with no insecure copy found." : "http:// does not redirect to https://.", why: "Browsers label insecure sites, and buyers leave.", fix: "Redirect every http:// address to https://." });
  const hsts = home.headers["strict-transport-security"];
  add({ id: "hsts", category: "trust", weight: 1, status: hsts ? "pass" : "warn", title: hsts ? "Browsers are told to stay on HTTPS" : "Browsers are not told to stay on HTTPS", evidence: hsts ? `Strict-Transport-Security: ${String(hsts).slice(0, 80)}` : "No Strict-Transport-Security header.",
    why: "Without it, a first visit can still start on the insecure address.", fix: "Send this header once every subdomain works over HTTPS.", code: "Strict-Transport-Security: max-age=31536000" });
  const tel = $('a[href^="tel:"]').length > 0 || /\+357[\s\d]{8,}/.test(all);
  const mail = $('a[href^="mailto:"]').length > 0 || /[\w.+-]+@[\w-]+\.\w{2,}/.test(all);
  const place = /limassol|lemesos|λεμεσ|nicosia|λευκωσ|larnaca|λάρνακ|paphos|πάφο|cyprus|κύπρο|<address/i.test(all + ($("address").length ? "<address" : ""));
  const got = [tel && "phone", mail && "email", place && "location"].filter(Boolean) as string[];
  add({ id: "contact", category: "trust", weight: 2, status: rate(got.length === 3, got.length > 0), title: got.length === 3 ? "Contact details are easy to verify" : "Contact details are incomplete",
    evidence: got.length ? `Found: ${got.join(", ")}.` : "No phone, email or location found in the text.", why: "Engines cross-check a business against maps and directories before naming it.", fix: "Show the same name, address and phone in the footer, in structured data and on Google Business Profile." });
  const same = pages.some((p) => p.hasSameAs);
  add({ id: "sameas", category: "trust", weight: 2, status: rate(same, org), title: same ? "The business is linked to its other profiles" : "Nothing ties the site to its other profiles", evidence: same ? "sameAs is present in structured data." : "No sameAs links in structured data.",
    why: "These links confirm that your site, LinkedIn page and registry entry are one company.", fix: "List your LinkedIn, Google Maps and registry pages under sameAs." });
  const about = page.links.some((l) => /about|company|team|who-we|our-story/i.test(new URL(l).pathname));
  add({ id: "about", category: "trust", weight: 1, status: about ? "pass" : "warn", title: about ? "There is a page about the company" : "No page about the company was found", evidence: about ? "Linked from this page." : "No link to an about, company or team page.",
    why: "For finance, property and health, engines look for who stands behind the claims.", fix: "Publish an about page with named people and their credentials." });

  /* SPEED */
  const kb = Math.round(home.bytes / 1024);
  add({ id: "ttfb", category: "speed", weight: 3, status: rate(home.ttfb < 800, home.ttfb < 1800), title: home.ttfb < 800 ? "The server answers quickly" : "The server is slow to answer", evidence: `First byte after ${home.ttfb.toLocaleString("en-GB")} ms from our server.`,
    why: "Everything else waits for this. Slow answers also reduce how much gets crawled.", fix: "Cache pages at the edge and serve static HTML where you can." });
  add({ id: "weight", category: "speed", weight: 1, status: rate(kb < 250, kb < 600), title: kb < 250 ? "The HTML is light" : "The HTML is heavy", evidence: `${kb.toLocaleString("en-GB")} KB before images and scripts.`, why: "Heavy HTML delays the first paint on mobile.", fix: "Remove inline data, repeated markup and embedded styles." });
  const blocking = $("head script[src]:not([async]):not([defer]):not([type=module]):not([nomodule])").length;
  add({ id: "blocking", category: "speed", weight: 2, status: rate(blocking === 0, blocking <= 2), title: blocking ? `${plural(blocking, "script holds", "scripts hold")} up the page` : "No script holds up the page", evidence: `${blocking} blocking of ${plural(scripts, "external script")}.`,
    why: "The browser shows nothing until these have loaded.", fix: "Add defer to scripts in the head.", code: '<script src="/app.js" defer></script>' });
  const compressed = !!home.headers["content-encoding"];
  add({ id: "compression", category: "speed", weight: 1, status: rate(compressed, kb < 20), title: compressed ? "Pages are compressed" : "Pages are sent uncompressed", evidence: compressed ? `Encoding: ${home.headers["content-encoding"]}.` : "No content-encoding header.", why: "Compression usually cuts HTML size by more than half.", fix: "Turn on Brotli or gzip at the server or CDN." });
  const viewport = attr('meta[name="viewport" i]');
  add({ id: "viewport", category: "speed", weight: 2, status: rate(!!viewport), title: viewport ? "The page is set up for phones" : "The page is not set up for phones", evidence: viewport ? "A viewport tag is set." : "No viewport tag was found.", why: "Google ranks the mobile version of a page.", fix: "Add a viewport tag.", code: '<meta name="viewport" content="width=device-width, initial-scale=1">' });

  const cache = String(home.headers["cache-control"] ?? "");
  const cached = !!(home.headers.etag || home.headers["last-modified"] || /max-age=[1-9]|s-maxage=[1-9]/.test(cache) || home.headers["x-vercel-cache"] || home.headers["cf-cache-status"] || home.headers.age);
  add({ id: "cache", category: "speed", weight: 1, status: cached ? "pass" : "warn", title: cached ? "Repeat visits can reuse the page" : "Every visit fetches the page again", evidence: cache ? `Cache-Control: ${cache.slice(0, 90)}` : cached ? "The response carries an ETag, a date or a cache header." : "No caching headers were sent.",
    why: "Crawlers come back often. Caching lets them check for changes without a full download.", fix: "Send an ETag or Last-Modified header, and cache public pages at the CDN." });
  const sized = $("img").filter((_, el) => !!($(el).attr("width") && $(el).attr("height")) || /aspect-ratio|position:\s*absolute|height:/i.test($(el).attr("style") ?? "")).length;
  add({ id: "sizes", category: "speed", weight: imgs ? 1 : 0, status: rate(sized === imgs, sized / Math.max(imgs, 1) >= 0.7), title: !imgs ? "No images to measure (not scored)" : sized === imgs ? "Images reserve their space" : `${plural(imgs - sized, "image has", "images have")} no set size`, evidence: `${sized} of ${plural(imgs, "image")} state a width and height.`,
    why: "The page jumps while unsized images load, which Google measures as layout shift.", fix: "Set width and height on every image, in HTML or CSS." });
  const nodes = $("*").length, outside = [...new Set($("script[src],link[rel=stylesheet][href],iframe[src]").map((_, el) => { try { return new URL($(el).attr("src") ?? $(el).attr("href") ?? "", final).host; } catch { return ""; } }).get().filter((h) => h && h !== final.host))];
  add({ id: "dom", category: "speed", weight: 1, status: rate(nodes < 1500, nodes < 3000), title: nodes < 1500 ? "The page is simple to build" : "The page is complex to build", evidence: `${nodes.toLocaleString("en-GB")} HTML elements. ${outside.length ? `Files from ${plural(outside.length, "other host")}: ${outside.slice(0, 5).join(", ")}.` : "No scripts or styles from other hosts."}`,
    why: "Phones slow down on large pages, and each outside host adds a new connection.", fix: "Remove unused widgets and nested wrappers. Drop outside scripts nobody uses." });

  const txt = (v: unknown): string => typeof v === "string" ? v : Array.isArray(v) ? v.map(txt).filter(Boolean).slice(0, 4).join(", ") : v && typeof v === "object" ? ["streetAddress", "postalCode", "addressLocality", "addressCountry", "name"].map((k) => txt((v as Record<string, unknown>)[k])).filter(Boolean).join(", ") : "";
  const fact = (label: string, key: string, fall?: string | null): Tech["entity"][number] => { const v = clean(txt(orgNode?.[key])).slice(0, 160); return v ? { label, value: v, source: "schema" } : fall ? { label, value: clean(fall).slice(0, 160), source: "text" } : { label, value: "", source: "" }; };
  const tech: Tech = {
    hops: home.hops, linksTested: statuses.length, broken: broken.slice(0, 20), outline: page.outline.slice(0, 40), passages: passages.slice(0, 4),
    response: [
      { label: "Status", value: `HTTP ${home.status}` }, { label: "First byte", value: `${home.ttfb} ms`, note: "From our server, not from a phone" }, { label: "HTML size", value: `${kb} KB`, note: "Unpacked, before images and scripts" },
      { label: "Compression", value: String(home.headers["content-encoding"] ?? "none") }, { label: "Server", value: String(home.headers.server ?? "not stated").slice(0, 60) }, { label: "Cache-Control", value: (cache || "not set").slice(0, 100) },
      { label: "Robots header", value: String(home.headers["x-robots-tag"] ?? "not set").slice(0, 100) }, { label: "HSTS", value: String(hsts ?? "not set").slice(0, 80) }, { label: "Canonical", value: canonical ? canonical.slice(0, 140) : "not set" },
      { label: "Sitemap", value: mapOk ? `${new URL(map!.url).pathname}, ${plural(mapCount, "entry", "entries")}` : "not found" }, { label: "Elements", value: nodes.toLocaleString("en-GB") }, { label: "Scripts", value: `${scripts}, ${blocking} blocking` },
    ],
    entity: [
      fact("Name", "name", attr('meta[property="og:site_name"]')), { label: "Type", value: orgNode ? txt(orgNode["@type"]).slice(0, 80) : "", source: orgNode ? "schema" : "" }, fact("Address", "address", place ? "A place is named in the text, with no full address record" : null),
      fact("Phone", "telephone", $('a[href^="tel:"]').first().attr("href")?.slice(4) ?? all.match(/\+357[\s\d]{8,12}/)?.[0]), fact("Email", "email", $('a[href^="mailto:"]').first().attr("href")?.slice(7).split("?")[0] ?? all.match(/[\w.+-]+@[\w-]+\.[\w.]*\w{2,}/)?.[0]), fact("Profiles", "sameAs"), fact("Opening hours", "openingHours"), { label: "Language", value: lang, source: lang ? "text" : "" },
    ],
    pages: [home, ...raw.filter((r): r is Fetched => !!r)].filter((r, i, a) => a.findIndex((x) => x.url === r.url) === i).map((r) => { const p = pages.find((x) => x.url === r.url); return { path: new URL(r.url).pathname, status: r.status, title: p?.title.length ?? 0, description: p?.description.length ?? 0, words: p?.words ?? 0, h1: p?.h1.length ?? 0, schema: p?.schemaTypes.length ?? 0, ttfb: r.ttfb }; }).slice(0, 10),
  };

  const facts: Facts = {
    url: start.href, finalUrl: home.url, host: final.host, title: page.title, description: page.description, h1: page.h1.slice(0, 5), h2: page.h2.slice(0, 20), words: page.words, lang,
    schemaTypes: types, ttfb: home.ttfb, htmlKb: kb, pagesRead: pages.map((p) => ({ url: p.url, title: p.title, words: p.words })), bots: bots.map(({ name, owner, allowed }, i) => ({ name, owner, allowed, http: door[i] })),
  };
  return { report: score(facts, checks, tech), pages };
}

export function score(facts: Facts, checks: Check[], tech: Tech): Report {
  const { score, categories } = total(checks);
  return { facts, checks, tech, score, categories };
}

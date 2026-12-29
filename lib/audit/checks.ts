import * as cheerio from "cheerio";
import { AuditError, fetchPublic, type Fetched } from "./fetch.ts";
import { AI_BOTS, isAllowed, parseRobots } from "./robots.ts";
import { rate as total } from "./score.ts";
import type { AuditEvent, Check, Facts, Report, Status, Tech } from "./types.ts";

type Page = {
  url: string; title: string; description: string; h1: string[]; h2: string[]; h3: number;
  text: string; words: number; schemaTypes: string[]; schemaErrors: number; hasSameAs: boolean; links: string[];
  canonical: string; noindex: boolean; questions: string[]; socials: string[]; phone: string; email: string; place: boolean; about: boolean;
  outline: Tech["outline"]; passages: Tech["passages"]; nodes: Record<string, unknown>[];
};

/** What each robots directive list says, ignoring rules written for one named crawler that is not Google. */
export function directives(...lists: (string | string[] | undefined)[]) {
  return lists.flat().flatMap((l) => (l ?? "").toLowerCase().split(",")).map((d) => d.trim()).flatMap((d) => {
    const named = /^([a-z0-9_-]+):\s*(noindex|none|nosnippet|noarchive|nofollow|all|index|max-snippet.*)$/.exec(d);
    return named && !/^max-/.test(d) ? (/^(googlebot|robots)$/.test(named[1]) ? [named[2]] : []) : d ? [d.replace(/\s+/g, "")] : [];
  });
}
/** Google forgives comments, CDATA wrappers and raw line breaks in JSON-LD, so we do too before calling a block broken. */
export function readJsonLd(raw: string): unknown {
  const text = raw.replace(/^\s*(?:\/\*\s*)?<!\[CDATA\[(?:\s*\*\/)?|(?:\/\*\s*)?\]\]>(?:\s*\*\/)?\s*$|^\s*<!--|-->\s*$/g, "").replace(/[\u0000-\u001f]+/g, " ").trim().replace(/;$/, "");
  return text ? JSON.parse(text) : null;
}
/** "+357) 25 324 215", "wa.me/0035796..." and "25-324215" all become one dialable number. Anything unclear becomes nothing. */
export function tidyPhone(raw: string) {
  let n = raw.replace(/^https?:\/\/(?:wa\.me\/|api\.whatsapp\.com\/send\/?)/i, "+").replace(/(?!^\+)[^\d]/g, "").replace(/^\+?00/, "+");
  if (/^[29]\d{7}$/.test(n)) n = `+357${n}`;
  if (/^357\d{8}$/.test(n)) n = `+${n}`;
  if (/123456|(\d)\1{6}/.test(n)) return "";
  return /^\+357/.test(n) ? (/^\+357[279]\d{7}$/.test(n) ? `+357 ${n.slice(4, 6)} ${n.slice(6)}` : "") : /^\+[1-9]\d{8,13}$/.test(n) ? n : "";
}
/** Of everything the site calls itself, the shortest that shares a real part of its web address. */
export function businessName(host: string, names: string[]) {
  const flat = (t: string) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, ""), label = flat(host.replace(/^www\./, "").split(".")[0]);
  const shared = (n: string) => { const t = flat(n); let best = 0; for (let i = 0; i < label.length; i++) for (let j = i + best + 1; j <= label.length && t.includes(label.slice(i, j)); j++) best = j - i; return best; };
  const fit = [...new Set(names.map((n) => n.trim()))].filter((n) => n && n.length <= 48 && !/^[#@]|\.[a-z]{2,4}$|^(home|about|meet|contact)\b|^(hotel|cyprus|law|law firm|car rental|clinic|villas?|properties|real estate|limassol|paphos|nicosia|larnaca|windows|dentists?)$/i.test(n) && !/\b(best|award|book|buy|rent|find|cheap|welcome)\b/i.test(n.replace(/rent[- ]a[- ]car/i, "")) && shared(n) >= Math.min(5, label.length));
  return fit.sort((a, b) => shared(b) - shared(a) || a.length - b.length)[0] ?? "";
}
const PLACE = /limassol|lemesos|λεμεσ|лимас|nicosia|λευκωσ|никоси|larnaca|larnaka|λάρνακ|ларнак|paphos|pafos|πάφο|пафос|ayia napa|protaras|paralimni|cyprus|κύπρο|кипр/i;
const SOCIAL = /^https?:\/\/(?:[\w-]+\.)?(?:facebook|instagram|linkedin|youtube|tiktok|x|twitter|tripadvisor|pinterest)\.[a-z.]+\/(?!sharer|share|intent|dialog|home\?|p\/|watch|embed|plugins|tr\?|hashtag)[^?#]{2,}|^https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|g\.page|(?:www\.)?google\.[a-z.]+\/maps)\/?[^#]{3,}/i;
/** Pages a firewall or a parked domain sends in place of the real site. Judging one of these would be judging the wrong page. */
const STANDIN = /just a moment\.\.\.|attention required! \| cloudflare|you are being redirected|checking your browser|verify(?:ing)? you are (?:a )?human|access denied|ddos protection by|domain (?:is )?for sale|this domain is parked|(?:under|down for) (?:maintenance|construction)|coming soon/i;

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
  $('script[type^="application/ld+json" i]').each((_, el) => {
    try { walk(readJsonLd($(el).text())); } catch { schemaErrors++; }
  });
  // The same facts can be written as microdata or RDFa, which Google reads as well.
  $('[itemtype*="schema.org" i]').each((_, el) => {
    const o: Record<string, unknown> = { "@type": ($(el).attr("itemtype") ?? "").split(/\s+/)[0].replace(/^https?:\/\/(?:www\.)?schema\.org\//i, "") };
    $(el).find("[itemprop]").each((_, p) => { if ($(p).parent().closest("[itemscope]").get(0) === el || $(p).is("[itemscope]")) o[$(p).attr("itemprop")!] ??= clean($(p).attr("content") ?? $(p).attr("href") ?? $(p).text()) || "present"; });
    walk(o);
  });
  $('[typeof][vocab*="schema.org" i],[vocab*="schema.org" i] [typeof]').each((_, el) => walk({ "@type": $(el).attr("typeof")!.replace(/^schema:/, "") }));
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
  const canonical = $('link[rel="canonical" i]').first().attr("href") ?? "";
  const noindex = directives($('meta[name="robots" i]').attr("content"), $('meta[name="googlebot" i]').attr("content"), res.headers["x-robots-tag"]).some((d) => d === "noindex" || d === "none");
  const socials = [...new Set($("a[href]").map((_, el) => $(el).attr("href")!.trim()).get().filter((h) => SOCIAL.test(h)))].slice(0, 8);
  const about = $("a[href]").toArray().some((el) => /about|company|team|who-we|our-story|etair|sxetika|o-nas|firm|profile/i.test($(el).attr("href")!) || /\babout\b|who we are|our (?:story|team|firm|company)|σχετικ|εταιρ|ποιοι είμαστε|о нас|о компании/i.test($(el).text()));
  const cfMail = $("[data-cfemail],a[href*='/cdn-cgi/l/email-protection']").length > 0;
  const telHref = $('a[href^="tel:" i],a[href*="wa.me/"],a[href*="api.whatsapp.com/"]').first().attr("href") ?? "", mailHref = $('a[href^="mailto:" i]').first().attr("href") ?? "";
  const mapped = $("address,iframe[src*='google.com/maps'],iframe[src*='maps.google'],a[href*='google.com/maps'],a[href*='goo.gl/maps'],a[href*='maps.app.goo.gl']").length > 0;
  // An image inside a heading is read by its alt text.
  const heads = (tag: string) => $(tag).map((_, el) => clean($(el).text()) || clean($(el).find("img[alt]").attr("alt") ?? "")).get().filter(Boolean);
  // Questions live in headings, but just as often in accordions and lists.
  const questions = [...new Set($("h1,h2,h3,h4,h5,h6,summary,dt,button,[role=button],[role=tab],strong,b,[class*=accordion i],[class*=faq i],[class*=toggle i]").map((_, el) => clean($(el).text())).get().filter((t) => t.length > 9 && t.length < 160 && /[?;\u037e]$/.test(t) && t.split(" ").length > 2))];
  const h1 = heads("h1"), h2 = heads("h2"), h3 = heads("h3").length;
  $("script,style,noscript,template,svg,iframe").remove();
  const outline = $("h1,h2,h3,h4").map((_, el) => ({ level: Number(el.tagName[1]), text: clean($(el).text()).slice(0, 110) })).get().filter((h) => h.text).slice(0, 60);
  // Paragraphs an engine could lift out whole: the right length, and saying something checkable or defining something.
  const site = title.split(/[|:\-\u2013\u2014]/).pop()!.trim().toLowerCase(), seen = new Set<string>();
  const passages = $("p,dd,li,blockquote,td,div,span").filter((_, el) => !$(el).closest("nav,footer,form").length && !$(el).find("p,li,div,dd,td,blockquote,h1,h2,h3,h4,section,article").length && !(el.tagName === "span" && $(el).closest("p,li,dd,td,blockquote").length)).map((_, el) => clean($(el).text())).get().flatMap((t) => {
    const n = t.split(" ").length;
    if (n < 18 || n > 90 || seen.has(t) || !/[.!?;:)"”»]$/.test(t)) return [];
    seen.add(t);
    const why = [FIGURE.test(t) && "has a figure", /\b(?:is|are|means|offers|provides)\b/i.test(t.split(" ").slice(0, 8).join(" ")) && "opens with a statement", site.length > 2 && t.toLowerCase().includes(site) && "names the business", n >= 25 && n <= 65 && "is an easy length to quote"].filter(Boolean) as string[];
    return why.length > 1 ? [{ text: t.slice(0, 420), words: n, page: base.pathname, why }] : [];
  });
  // Block tags carry no whitespace of their own, so words would otherwise fuse.
  $("p,div,li,h1,h2,h3,h4,td,th,br,section,a,span,button").each((_, el) => { $(el).append(" "); });
  const text = clean($("body").text());
  return { url: res.url, title, description, h1, h2, h3, text, words: text ? text.split(" ").length : 0,
    schemaTypes: [...schemaTypes].filter(Boolean), schemaErrors, hasSameAs, links: [...links], outline, passages, nodes, canonical, noindex, questions, socials, about,
    phone: telHref ? decodeURIComponent(telHref.replace(/^tel:|%(?![0-9a-f]{2})/gi, "")).split("?")[0].slice(0, 40) : text.match(/(?:\+|\b00)\d[\d\s().-]{7,16}\d|\b[279]\d[\s-]?\d{3}[\s-]?\d{3}\b/)?.[0] ?? "",
    email: mailHref ? mailHref.slice(7).split("?")[0].slice(0, 80) : text.match(/[\w.+-]+@[\w-]+\.[\w.]*\w{2,}/)?.[0] ?? (cfMail ? "protected" : ""),
    place: mapped || PLACE.test(text) || nodes.some((n) => /PostalAddress/.test(String(n["@type"])) || !!n.address) };
}

/** Read first, because several checks say whether these exist. */
const FIRST = /(faq|question|contact|about|epikoin|etair)/i;
const PRIORITY = /(service|about|solution|product|propert|project|treatment|menu|room|contact|pricing|faq|expert|practice|what-we-do|company)/i;

export async function runAudit(start: URL, emit: (e: AuditEvent) => void): Promise<{ report: Report; pages: Page[] }> {
  const step = (text: string) => emit({ type: "step", text });
  const checks: Check[] = [];
  // Second looks stop after this many seconds. A claim that could not be confirmed in time is dropped, never guessed.
  const began = Date.now(), inTime = () => Date.now() - began < 32_000;
  const add = (c: Check) => {
    checks.push(c);
    emit({ type: "found", text: c.title, status: c.status, category: c.category, evidence: c.evidence });
  };
  const rate = (ok: boolean, meh = false): Status => (ok ? "pass" : meh ? "warn" : "fail");

  step(`Opening ${start.host}`);
  let home = await fetchPublic(start);
  // A tiny page that only forwards the visitor is not the site. Browsers and Google follow it, so we do.
  const forward = home.body.length < 4000 ? home.body.match(/http-equiv=["']?refresh["']?[^>]*url=\s*["']?([^"'>\s]+)/i)?.[1] ?? home.body.match(/(?:window\.|document\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/)?.[1] ?? home.body.match(/location\.replace\(\s*["']([^"']+)["']/)?.[1] : undefined;
  if (home.status === 200 && forward) {
    const next = await fetchPublic(new URL(forward, home.url)).catch(() => null);
    if (next?.status === 200) home = { ...next, hops: [...home.hops, home.url, ...next.hops] };
  }
  if (home.status === 401 || home.status === 403 || home.status === 429)
    throw new AuditError(`${start.host} turned our reader away (HTTP ${home.status}). Its firewall may be doing the same to AI crawlers, which is worth checking.`);
  if (home.status >= 400) throw new AuditError(`${start.host} returned an error page (HTTP ${home.status}).`);
  if (home.headers["content-type"] && !/html/i.test(home.headers["content-type"])) throw new AuditError("That address is a file, not a web page. Try the home page.");

  const $ = cheerio.load(home.body);
  const page = readPage(home);
  if (page.words < 100 && (STANDIN.test(`${page.title} ${page.text}`) || new URL(home.url).pathname === "/lander" || forward === "/lander")) throw new AuditError(`${start.host} sent a holding page or a security check instead of the website, so a fair audit is not possible right now.`);
  const final = new URL(home.url);
  const origin = final.origin;
  const attr = (sel: string, a = "content") => clean($(sel).first().attr(a) ?? "");

  step("Reading robots.txt, the sitemap and llms.txt");
  const soft = (path: string) => fetchPublic(new URL(path, origin), { timeout: 6000, maxBytes: 1_500_000 }).catch(() => null);
  const secureProbe = final.protocol === "https:"
    ? fetchPublic(new URL(`http://${final.host}/`), { timeout: 5000, maxBytes: 60_000 }).catch(() => null) : Promise.resolve(null);
  const candidates = page.links.filter((l) => { const u = new URL(l); return u.pathname !== final.pathname && !u.search; });
  const rank = (l: string) => { const p = new URL(l).pathname; return FIRST.test(p) ? 0 : PRIORITY.test(p) ? 1 : 2; };
  const inner = candidates.filter((l) => !/\/cdn-cgi\//.test(l)).sort((a, b) => rank(a) - rank(b)).slice(0, 9);
  const pagesJob = Promise.all(inner.map((l) => fetchPublic(new URL(l), { timeout: 7000, maxBytes: 1_500_000 }).catch(() => null)));
  // Our own name plus the crawler's, so firewalls that filter by name react as they would to it and logs still show who asked.
  const doorJob = Promise.all(AI_BOTS.map((b) => fetchPublic(new URL(final.href), { timeout: 6000, maxBytes: 20_000, agent: `Mozilla/5.0 (compatible; VisibleAudit/1.0; access test for ${b.name})` }).then((r) => r.status, () => null)));
  const missingJob = soft(`/visible-audit-${Math.random().toString(36).slice(2, 10)}`);
  const twin = final.host.startsWith("www.") ? final.host.slice(4) : `www.${final.host}`;
  const twinJob = twin.split(".").length > 4 ? Promise.resolve(null) : fetchPublic(new URL(`${final.protocol}//${twin}/`), { timeout: 5000, maxBytes: 60_000 }).catch(() => null);
  const spare = page.links.filter((l) => !inner.includes(l) && !/\/cdn-cgi\//.test(l) && new URL(l).pathname !== final.pathname).slice(0, 12);
  const linkJob = Promise.all(spare.map((l) => fetchPublic(new URL(l), { timeout: 6000, maxBytes: 4_000 }).then((r) => ({ url: l, path: new URL(l).pathname, status: r.status }), () => null)));
  const [robotsRes, llmsRes, probe] = await Promise.all([soft("/robots.txt"), soft("/llms.txt"), secureProbe]);

  const isText = (r: Fetched | null) => !!r && r.status === 200 && !/^\s*</.test(r.body);
  const robots = parseRobots(isText(robotsRes) ? robotsRes!.body : "");
  const path = final.pathname || "/";
  const bots = AI_BOTS.map((b) => ({ name: b.name, owner: b.owner, core: b.core, allowed: isAllowed(robots, b.name, path) }));

  step("Knocking at the server as each AI crawler");
  const door = await doorJob;
  // Every place a sitemap is usually kept. "No answer" is remembered apart from "not there".
  const isMap = (m: Fetched | null) => !!m && m.status === 200 && (/<(?:\w+:)?(?:urlset|sitemapindex)[\s>]/i.test(m.body) || (/text\/plain/i.test(m.headers["content-type"] ?? "") && /^\s*https?:\/\//.test(m.body)));
  const spots = [...new Set([...robots.sitemaps.slice(0, 3), "/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml", "/sitemap-index.xml", "/sitemap.xml.gz", "/sitemap.php", "/sitemap.txt", ...(final.pathname.length > 1 ? [`${final.pathname.replace(/\/$/, "")}/sitemap.xml`] : [])].map((p) => { try { return new URL(p, origin).href; } catch { return ""; } }).filter(Boolean))];
  let map: Fetched | null = null, mapUnsure = false;
  const named = robots.sitemaps.length || 1;
  for (const group of [spots.slice(0, named + 1), spots.slice(named + 1)]) {
    if (map) break;
    if (!inTime()) { mapUnsure = true; break; }
    const got = await Promise.all(group.map((spot) => fetchPublic(new URL(spot), { timeout: 6000, maxBytes: 1_500_000 }).catch(() => null)));
    map = got.find((m, i) => isMap(m) || (m?.status === 200 && /\.gz$/.test(group[i]) && m.bytes > 60 && !/html/i.test(m.headers["content-type"] ?? ""))) ?? null;
    if (got.some((m) => !m || ![200, 404, 410].includes(m.status))) mapUnsure = true;
  }
  const mapOk = !!map;
  const mapCount = mapOk ? (map!.body.match(/<(?:\w+:)?loc>/gi) ?? map!.body.match(/^\s*https?:/gm) ?? []).length : 0;

  /* ACCESS */
  const blockedCore = bots.filter((b) => b.core && !b.allowed);
  // 4xx means "no rules". No answer or a server error means we do not know.
  const robotsKnown = !!robotsRes && robotsRes.status < 500 && robotsRes.status !== 429 && robotsRes.status !== 403;
  add({ id: "bots", category: "access", weight: robotsKnown ? 3 : 0, status: rate(!blockedCore.length),
    title: blockedCore.length ? `${plural(blockedCore.length, "search crawler is", "search crawlers are")} blocked` : robotsKnown ? "Search and AI crawlers are allowed in" : "robots.txt could not be read (not scored)",
    evidence: blockedCore.length ? `robots.txt blocks ${blockedCore.map((b) => `${b.name} (${b.owner})`).join(", ")}.` : !robotsKnown ? "The server did not answer the request." : `${isText(robotsRes) ? "robots.txt lets in" : "There is no robots.txt, which lets in everyone:"} ${bots.filter((b) => b.core).map((b) => b.name).join(", ")}.`,
    why: "A blocked crawler cannot read the page, so that engine cannot quote it.",
    fix: "Remove the rule for these crawlers in robots.txt, unless the block is a deliberate policy.",
    code: blockedCore.map((b) => `User-agent: ${b.name}\nAllow: /`).join("\n\n") || undefined });

  // A refusal only counts if it happens again on its own, while a normal visit still gets in. Otherwise it was our burst of requests.
  const REFUSED = [401, 403, 406];
  const turned: typeof bots = [];
  const suspects = bots.filter((_, i) => door[i] !== null && REFUSED.includes(door[i]!));
  for (const b of suspects) {
    if (!inTime()) break;
    const again = await fetchPublic(new URL(final.href), { timeout: 4000, maxBytes: 20_000, agent: `Mozilla/5.0 (compatible; VisibleAudit/1.0; access test for ${b.name})` }).then((x) => x.status, () => null);
    if (again !== null && REFUSED.includes(again)) turned.push(b);
  }
  if (turned.length && (await fetchPublic(new URL(final.href), { timeout: 5000, maxBytes: 20_000 }).then((x) => x.status, () => null)) !== 200) turned.length = 0;
  const answered = door.filter((d) => d !== null).length;
  add({ id: "door", category: "access", weight: answered ? 2 : 0, status: rate(!turned.length, true),
    title: turned.length ? `The server refused ${plural(turned.length, "crawler name")}` : answered ? "The server opens for every crawler name we tried" : "The crawler visits got no answer (not scored)",
    evidence: turned.length ? `It refused ${turned.map((b) => `${b.name} (HTTP ${door[bots.indexOf(b)]})`).join(", ")}, twice, and let a normal visit in. The real crawler may still get in if the firewall knows its address.` : `${answered} of ${bots.length} test visits were answered. None was refused twice.`,
    why: "A firewall can block AI crawlers even when robots.txt invites them. This is worth checking in its settings.",
    fix: "In your firewall or CDN bot settings, allow the search crawlers you want to be quoted by. Cloudflare has its own switch for AI bots." });
  add({ id: "redirects", category: "access", weight: 1, status: rate(home.hops.length <= 1, home.hops.length === 2),
    title: home.hops.length > 1 ? `Visitors pass ${home.hops.length} redirects before the page` : "No redirect chain on the way in",
    evidence: home.hops.length ? `${[...home.hops, home.url].join(" → ").slice(0, 300)}` : "The address answers directly.",
    why: "Each hop costs time, and crawlers give up on long chains.", fix: "Send every old address straight to the final one in a single 301." });

  const rules = directives(attr('meta[name="robots" i]'), attr('meta[name="googlebot" i]'), home.headers["x-robots-tag"]);
  const robotsMeta = rules.join(", ");
  const noindex = rules.some((d) => d === "noindex" || d === "none");
  add({ id: "noindex", category: "access", weight: 3, status: rate(!noindex),
    title: noindex ? "This page tells search engines to leave it out" : "The page may be indexed",
    evidence: noindex ? `A robots directive reads ${quote(robotsMeta.trim())}.` : "No noindex directive in the HTML or the response headers.",
    why: "A noindex page does not appear in Google at all.", fix: "Remove the noindex directive from this page." });

  // A short page is not a JavaScript page. It only counts when the HTML shows an empty app shell or hardly a word next to scripts.
  const shell = $("#root,#app,#__next,#__nuxt,app-root,[data-reactroot]").toArray().some((el) => clean($(el).clone().find("script,style,noscript").remove().end().text()).split(" ").length < 20);
  const needsJs = /enable javascript|javascript is (?:required|disabled)|requires javascript|need to enable javascript/i.test($("noscript").text());
  const scripts = $("script[src]").length;
  const thin = page.words < 120 && scripts > 0 && (shell || needsJs || page.words < 30);
  add({ id: "render", category: "access", weight: 3, status: rate(!thin, page.words >= 80),
    title: thin ? "The text only appears after JavaScript runs" : "The text is in the HTML",
    evidence: `${plural(page.words, "word")} found in the raw HTML, alongside ${plural(scripts, "external script")}.`,
    why: "Many AI crawlers do not run JavaScript. Text that arrives later may never be read.",
    fix: "Render the main text on the server, so it is in the first HTML response." });

  const nosnippet = rules.some((d) => d === "nosnippet" || d === "max-snippet:0");
  add({ id: "snippet", category: "access", weight: 2, status: rate(!nosnippet),
    title: nosnippet ? "Quoting is switched off" : "Engines may quote the page",
    evidence: nosnippet ? "A nosnippet rule is set on this page." : "No nosnippet or max-snippet limit found.",
    why: "Google does not quote nosnippet pages in results or in AI Overviews.", fix: "Remove the nosnippet or max-snippet:0 directive." });

  /* INDEXING */
  const tl = page.title.length;
  add({ id: "title", category: "indexing", weight: 3, status: rate(tl >= 25 && tl <= 65, tl > 0),
    title: !tl ? "The page has no title" : tl < 25 ? "The title is very short" : tl > 65 ? "The title may be cut off" : "The title is a sensible length",
    evidence: tl ? `${quote(page.title)} is ${plural(tl, "character")}.` : "No <title> tag was found.",
    why: "The title is the headline people read in search results before choosing who to visit.",
    fix: "Write 30 to 60 characters: what you sell, where, then your name." });
  const dl = page.description.length;
  add({ id: "description", category: "indexing", weight: 2, status: rate(dl >= 70 && dl <= 165, dl > 0),
    title: !dl ? "There is no meta description" : dl < 70 ? "The meta description is thin" : dl > 165 ? "The meta description may be cut off" : "The meta description is a sensible length",
    evidence: dl ? `${quote(page.description, 120)} is ${plural(dl, "character")}.` : "No meta description tag was found.",
    why: "It is your sales line in the search result. Without one, Google picks a sentence for you.",
    fix: "Write 120 to 155 characters: the offer, the proof, the next step." });
  const canonical = attr('link[rel="canonical" i]', "href");
  let canonicalOff = false;
  try { canonicalOff = !!canonical && new URL(canonical, final).host.replace(/^www\./, "") !== final.host.replace(/^www\./, ""); } catch { canonicalOff = true; }
  add({ id: "canonical", category: "indexing", weight: canonicalOff ? 3 : 1, status: rate(!!canonical && !canonicalOff, !canonicalOff),
    title: canonicalOff ? "The canonical tag points to another site" : canonical ? "A canonical address is set" : "No canonical address is set",
    evidence: canonical ? `Canonical: ${canonical.slice(0, 140)}` : "No canonical link tag was found.",
    why: "It tells engines which copy of a page should collect the ranking.", fix: "Add a canonical tag that points to the page's own clean address.",
    code: `<link rel="canonical" href="${final.origin}${final.pathname}">` });
  add({ id: "sitemap", category: "indexing", weight: mapOk || !mapUnsure ? 2 : 0, status: rate(mapOk || mapUnsure),
    title: mapOk ? "A sitemap is available" : mapUnsure ? "The sitemap could not be checked (not scored)" : "No sitemap was found",
    evidence: mapOk ? `${map!.url} lists ${plural(mapCount, "entry", "entries")}.` : mapUnsure ? "The server did not answer every request, so we do not count this." : `robots.txt names none that opens, and none of the ${spots.length} usual addresses has one.`,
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
  const known404 = !!missing && ![401, 403, 429, 503].includes(missing.status), gone = missing?.status === 404 || missing?.status === 410, crash = !!missing && missing.status >= 500;
  add({ id: "soft404", category: "indexing", weight: known404 ? 1 : 0, status: rate(!known404 || gone, known404),
    title: !known404 ? "The missing page test got no clear answer (not scored)" : gone ? "Missing pages are reported as missing" : crash ? "A wrong address causes a server error" : "Wrong addresses open as if they were real pages",
    evidence: missing ? `An address that cannot exist answered HTTP ${missing.status}.` : "The request timed out.",
    why: "Engines should be told plainly that a page is gone, or they keep coming back to it.", fix: "Return a real 404 status for addresses that do not exist." });
  const twinRes = await twinJob, twin$ = twinRes ? cheerio.load(twinRes.body) : null;
  const twinCanon = twin$?.('link[rel="canonical" i]').attr("href") ?? "", settled = (() => { try { return !!twinCanon && !!canonical && new URL(twinCanon, twinRes!.url).host === new URL(canonical, final).host; } catch { return false; } })();
  // Both must show the same page, with no canonical tag that already settles which one counts.
  const split = !!twinRes && twinRes.status === 200 && new URL(twinRes.url).host !== final.host && clean(twin$!("head title").first().text()) === page.title && !settled;
  add({ id: "host", category: "indexing", weight: 2, status: rate(!split, !!canonical),
    title: split ? "The site opens at two addresses" : "The site has one main address",
    evidence: settled ? `Any second copy points to ${new URL(canonical, final).host}.` : split ? `${final.host} and ${new URL(twinRes!.url).host} both answer with a page.` : twinRes ? `${twin} leads to ${final.host}.` : `${twin} does not open a second copy.`,
    why: "Two copies share the links and trust that one should collect.", fix: `Redirect ${twin} to ${final.host} with a 301.` });

  /* CONTENT */
  add({ id: "h1", category: "content", weight: 2, status: rate(page.h1.length > 0),
    title: !page.h1.length ? "There is no main heading in the HTML" : page.h1.length > 1 ? `There are ${page.h1.length} main headings, which Google accepts` : "There is one main heading",
    evidence: page.h1.length ? page.h1.slice(0, 3).map((h) => quote(h, 70)).join(", ") : "No H1 with text was found.",
    why: "The H1 tells readers and machines what the page is about.", fix: "Use one H1 that names the service and the place." });
  add({ id: "depth", category: "content", weight: 3, status: rate(page.words >= 300, page.words >= 120),
    title: page.words >= 300 ? "The page has enough text to work with" : "There is little text in the HTML",
    evidence: `${plural(page.words, "word")} in the HTML, menus and footer included.`,
    why: "There is no minimum length, but an engine can only match and quote facts that are written down.", fix: "State who you serve, what you do, how it works, what it costs or depends on, and where you operate." });
  const subheads = page.h2.length + page.h3;
  add({ id: "headings", category: "content", weight: 1, status: rate(page.h2.length >= 3, page.h2.length > 0),
    title: page.h2.length >= 3 ? "Subheadings break up the page" : "The page has few subheadings", evidence: `${plural(page.h2.length, "H2")}, ${plural(subheads, "subheading")} in total.`,
    why: "Headings help readers and engines find the part that answers their question.", fix: "Give each topic its own H2, phrased the way a buyer would ask about it." });
  // Tracking pixels, decoration and no-JavaScript copies are not pictures a visitor sees.
  const seenImgs = $("img").filter((_, el) => !$(el).closest("noscript,[aria-hidden=true]").length && !/^(presentation|none)$/.test($(el).attr("role") ?? "") && !["0", "1"].includes($(el).attr("width") ?? ""));
  const imgs = seenImgs.length, noAlt = seenImgs.filter("img:not([alt]):not([aria-label])").length;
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
  // Two addresses with one canonical are one page, and pages kept out of Google cannot compete in it.
  const where = (p: Page) => new URL(p.url).pathname;
  const identity = (p: Page) => { try { return new URL(p.canonical || p.url, p.url).href.replace(/\/(?:index\.\w+)?$/, ""); } catch { return p.url; } };
  const rivals = pages.filter((p, i, a) => !p.noindex && !/privacy|terms|cookie|login|register|cart|checkout|password|policy|reservation|booking|\/review\/|thank|search|wishlist/i.test(where(p)) && a.findIndex((x) => identity(x) === identity(p)) === i);
  // A translated page may keep its title for a while. Only pages in the same language compete.
  const tongue = (p: Page) => /^\/([a-z]{2})(?:-[a-z]{2})?(?=\/|$)/i.exec(where(p))?.[1].toLowerCase() ?? "";
  const same_ = (get: (p: Page) => string) => { const seen = new Map<string, Page[]>(); for (const p of rivals) if (get(p)) { const key = `${tongue(p)} ${get(p)}`; seen.set(key, [...(seen.get(key) ?? []), p]); } return [...seen.values()].filter((g) => g.length > 1); };
  const sameT = same_((p) => p.title), sameD = same_((p) => p.description), dupes = [...sameT, ...sameD], both = [sameT.length && "title", sameD.length && "description"].filter(Boolean).join(" and ");
  add({ id: "dupes", category: "indexing", weight: rivals.length > 1 ? 2 : 0, status: rate(!dupes.length, !sameT.length),
    title: dupes.length ? `Several pages share the same ${both}` : rivals.length > 1 ? "Each page has its own title and description" : "Only one page was read, so repeats were not checked (not scored)",
    evidence: dupes.length ? dupes.slice(0, 2).map((g) => `Shared by ${g.slice(0, 4).map(where).join(", ")}`).join(". ") + "." : `${plural(rivals.length, "page")} compared.`,
    why: "Pages that look the same compete with each other, and Google picks one for you.", fix: "Write one title and one description per page, naming what only that page offers." });
  const skips = page.outline.filter((h, i, a) => i > 0 && h.level > a[i - 1].level + 1);
  add({ id: "outline", category: "content", weight: 1, status: rate(!skips.length, true), title: skips.length ? `${plural(skips.length, "heading skips", "headings skip")} a level` : "Headings follow a clean order",
    evidence: skips.length ? `For example ${quote(skips[0].text, 60)} jumps to H${skips[0].level}.` : `${plural(page.outline.length, "heading")} read in order.`, why: "Screen readers move around by heading level. Google does not rank on this.", fix: "Go down one level at a time: H1, then H2, then H3. Use CSS for size." });
  const tested = await linkJob, raw = await pagesJob;
  const statuses = [...tested, ...raw.map((r, i) => r && { url: inner[i], path: new URL(inner[i]).pathname, status: r.status })].filter((x): x is { url: string; path: string; status: number } => !!x);
  // Opened a second time, slowly, before we call a link broken. A busy server is not a dead link.
  const broken: typeof statuses = [];
  const doubtful = statuses.filter((x) => [404, 410, 500].includes(x.status)).slice(0, 8);
  for (let i = 0; i < doubtful.length && inTime(); i += 3) {
    const again = await Promise.all(doubtful.slice(i, i + 3).map((x) => fetchPublic(new URL(x.url), { timeout: 5000, maxBytes: 4_000 }).then((y) => y.status, () => null)));
    broken.push(...doubtful.slice(i, i + 3).filter((x, k) => again[k] === x.status));
  }
  add({ id: "broken", category: "content", weight: statuses.length ? 2 : 0, status: rate(!broken.length, broken.length === 1), title: broken.length ? `${plural(broken.length, "link leads", "links lead")} to an error` : "No dead links among those we tested",
    evidence: broken.length ? broken.slice(0, 5).map((b) => `${b.path} (HTTP ${b.status})`).join(", ") + "." : `${plural(statuses.length, "internal link")} opened from this page.`, why: "We opened each one twice. A dead link ends the visit, for a buyer and for a crawler.", fix: "Point each one at a live page, or redirect the old address." });
  // Filled in with what the site itself says, so it can be pasted after a quick read.
  const perSite = new Map(pages.flatMap((p) => p.socials).map((u) => { const x = new URL(u); return [x.host.replace(/^(www|m|[a-z]{2}-[a-z]{2})\./, "").split(".")[0], x.origin + x.pathname] as const; }).reverse());
  const socials = [...perSite.values()].reverse(), phone = pages.map((p) => tidyPhone(p.phone)).find(Boolean) ?? "", email = pages.map((p) => p.email).map((e) => e.replace(/%20/g, "").trim()).find((e) => e && e !== "protected" && !/@(?:email|example|domain|yourdomain|company|mysite|test)\./i.test(e)) ?? "";
  const siteName = businessName(final.host, [attr('meta[property="og:site_name"]'), ...page.title.split(/\s+[|\-\u2013\u2014:/]\s+|:\s/), ...pages.flatMap((p) => p.title.split(/\s+[|\-\u2013\u2014:]\s+/))]);
  const picture = (() => { try { return new URL(attr('meta[property="og:image"]') || "none:", final).href; } catch { return ""; } })();
  const card = { name: siteName || "ADD YOUR BUSINESS NAME", url: `${origin}/`, ...(/^https?:/.test(picture) ? { image: picture } : {}), ...(phone ? { telephone: phone } : {}), ...(email ? { email } : {}), address: { "@type": "PostalAddress", streetAddress: "ADD YOUR STREET", addressLocality: "ADD YOUR TOWN", ...(phone.startsWith("+357") ? { addressCountry: "CY" } : {}) }, ...(socials.length ? { sameAs: socials } : {}) };
  const types = [...new Set(pages.flatMap((p) => p.schemaTypes))];
  const ORG = /Organization|LocalBusiness|Corporation|RealEstateAgent|LegalService|Hotel|Restaurant|Dentist|Physician|FinancialService|Store|ProfessionalService|MedicalBusiness|LodgingBusiness|MedicalClinic|Hospital|Pharmacy|Attorney|Notary|Resort|BedAndBreakfast|Hostel|Motel|Winery|Brewery|Bar|Cafe|Bakery|TravelAgency|AutoRental|AutoDealer|AutomotiveBusiness|InsuranceAgency|AccountingService|Bank|Contractor|ConstructionBusiness|Plumber|Electrician|HealthAndBeautyBusiness|BeautySalon|DaySpa|HealthClub|SportsActivityLocation|EntertainmentBusiness|FoodEstablishment|VacationRental|EventVenue|EmploymentAgency|Physiotherapy|VeterinaryCare|TouristAttraction/;
  const org = types.some((t) => ORG.test(t));
  const schemaErrors = pages.reduce((n, p) => n + p.schemaErrors, 0);
  add({ id: "schema", category: "structure", weight: 3, status: rate(org, types.length > 0),
    title: org ? "The business is described in structured data" : types.length ? "Structured data exists, but not for the business" : schemaErrors ? "The structured data is broken, so engines cannot read it" : "There is no structured data in the HTML",
    evidence: types.length ? `Types found: ${types.slice(0, 10).join(", ")}.` : schemaErrors ? `${plural(schemaErrors, "block has", "blocks have")} a syntax error.` : `None in the HTML of the ${plural(pages.length, "page")} we read.`,
    why: "It states your name, place and services without guesswork, and makes pages eligible for rich results. Google does not require it for AI answers.", fix: "Paste this into the head of the home page. We filled in what your website says, so check it and add your street.",
    code: `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", ...card }, null, 2)}\n</script>` });
  const orgsOn = (p: Page) => p.nodes.filter((n) => [n["@type"]].flat().some((t) => typeof t === "string" && ORG.test(t))).sort((a, b) => Object.keys(b).length - Object.keys(a).length);
  const orgNode = orgsOn(page)[0] ?? pages.flatMap(orgsOn)[0];
  const lacks = ["name", "url", "logo", "address", "telephone", "sameAs"].filter((k) => !orgNode?.[k] && !(k === "telephone" && orgNode?.contactPoint) && !(k === "logo" && orgNode?.image));
  add({ id: "schema-full", category: "structure", weight: orgNode ? 2 : 0, status: rate(!orgNode || lacks.length <= 1, lacks.length <= 4), title: !orgNode ? "No business record to check (not scored)" : lacks.length ? `The business record lacks ${plural(lacks.length, "field")}` : "The business record is complete",
    evidence: orgNode ? (lacks.length ? `Missing: ${lacks.join(", ")}.` : "name, url, logo, address, telephone and sameAs are all present.") : "There is no Organization or LocalBusiness node.", why: "These fields are how an engine matches your site to your map listing and registry entry.", fix: "Add the missing fields to your Organization or LocalBusiness record." });
  add({ id: "schema-broken", category: "structure", weight: types.length || schemaErrors ? 2 : 0, status: rate(!schemaErrors), title: schemaErrors ? "Some structured data is broken" : types.length ? "Structured data has no syntax errors" : "No structured data to check (not scored)", evidence: schemaErrors ? `${plural(schemaErrors, "JSON-LD block")} could not be parsed.` : `${plural(pages.length, "page")} parsed.`, why: "Engines discard a block with a syntax error.", fix: "Validate the JSON and correct the syntax." });
  const og = ["og:title", "og:description", "og:image"].filter((p) => !attr(`meta[property="${p}"]`) && !attr(`meta[name="${p}"]`));
  add({ id: "og", category: "structure", weight: 1, status: rate(!og.length, og.length < 3), title: og.length ? "Shared links will look incomplete" : "Shared links have a title, text and image",
    evidence: og.length ? `Missing: ${og.join(", ")}.` : "og:title, og:description and og:image are all set.", why: "This is the preview people see in WhatsApp, Viber and LinkedIn.", fix: "Add these tags to the head of the page.",
    code: og.map((p) => `<meta property="${p}" content="${p === "og:title" ? page.title.replace(/"/g, "&quot;") || "ADD A TITLE" : p === "og:description" ? page.description.replace(/"/g, "&quot;") || "ADD ONE SENTENCE" : "ADD AN IMAGE ADDRESS, 1200 x 630"}">`).join("\n") || undefined });
  const landmarks = ["main", "header", "footer", "nav"].filter((t) => $(t).length || $(`[role=${{ main: "main", header: "banner", footer: "contentinfo", nav: "navigation" }[t]}]`).length);
  add({ id: "landmarks", category: "structure", weight: 1, status: rate(landmarks.includes("main") && landmarks.length >= 3, landmarks.length > 0),
    title: landmarks.includes("main") ? "The main content is marked" : "The main content is not marked", evidence: landmarks.length ? `Found: ${landmarks.map((l) => `<${l}>`).join(", ")}.` : "No semantic landmarks found.",
    why: "Landmarks help a parser separate your content from menus and footers.", fix: "Wrap the page content in one <main> element." });

  /* AI ANSWERS */
  const all = pages.map((p) => p.text).join(" ");
  const qHeads = [...new Set(pages.flatMap((p) => p.questions))];
  const faqData = types.some((t) => /^(FAQPage|Question|QAPage)$/.test(t));
  add({ id: "questions", category: "answers", weight: 2, status: rate(qHeads.length >= 3 || faqData, qHeads.length > 0),
    title: qHeads.length >= 3 || faqData ? "The site asks and answers buyer questions" : qHeads.length ? "Few buyer questions are written out" : "No buyer question is written out",
    evidence: qHeads.length ? `Found: ${qHeads.slice(0, 3).map((h) => quote(h, 60)).join(", ")}.` : faqData ? "Question and answer data is published." : `No heading, accordion or list in the HTML of the ${plural(pages.length, "page")} we read is phrased as a question.`,
    why: "People ask AI engines full questions. A page that asks and answers the same one is easy to cite.", fix: "Add the five questions your sales team hears most, each with a two-sentence answer first." });
  const figures = new Set(all.match(/(?:€|\$|£)\s?\d[\d,.]*|\d[\d,.]*\s?(?:€|%|m²|τ\.μ|м²)|\b(?:19[5-9]\d|20[0-3]\d)\b|\b\d[\d,.]*\+?\s(?!am\b|pm\b)[a-zα-ωа-яά-ώ]{3,}/gi) ?? []).size;
  add({ id: "figures", category: "answers", weight: 1, status: rate(figures >= 6, true),
    title: figures >= 6 ? "The text contains checkable figures" : "The text has few checkable figures", evidence: `${plural(figures, "different figure")} (prices, years, amounts) across ${plural(pages.length, "page")}.`,
    why: "Specific facts give an engine a reason to quote you and not a competitor.", fix: "Replace adjectives with numbers: years, volumes, prices, timelines, licence numbers." });
  const passages = pages.flatMap((p) => p.passages).filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i).sort((a, b) => b.why.length - a.why.length);
  add({ id: "passages", category: "answers", weight: 2, status: rate(passages.length >= 6, passages.length >= 2), title: passages.length >= 6 ? "Several short factual passages are ready to quote" : passages.length ? `Only ${plural(passages.length, "short factual passage")} found` : "No short factual passage was found",
    evidence: passages.length ? `Best one: ${quote(passages[0].text, 130)}` : `On ${plural(pages.length, "page")} we looked for paragraphs of 18 to 90 words that give a number, name the business or define something.`, why: "AI engines lift short passages that make sense on their own. Slogans and long blocks are skipped.", fix: "Open each key section with two or three sentences that name the business, state the fact and include a number." });
  const llms = isText(llmsRes);
  add({ id: "llms", category: "answers", weight: 0, status: "pass", title: llms ? "An llms.txt file is published (not scored)" : "No llms.txt file, which is fine",
    evidence: llms ? `${origin}/llms.txt is live.` : "Nothing found at /llms.txt.", why: "Google says it ignores this file, so it does not affect your score. Some other AI tools may read it.", fix: "Publish a short markdown summary of the business and its key pages." });
  const dated = $("time[datetime]").length > 0 || /"date(Modified|Published)"/.test(home.body) || !!attr('meta[property="article:modified_time"]');
  add({ id: "fresh", category: "answers", weight: 0, status: "pass", title: dated ? "The page carries a date (not scored)" : "No date on this page, which is normal for a home page", evidence: dated ? "A machine-readable date was found." : "No date in the HTML or structured data.",
    why: "Dates matter on guides, prices and news, less on a home page.", fix: "Show a last-updated date on pages whose facts change." });

  /* TRUST */
  const https_ = final.protocol === "https:";
  const upgrades = !probe || probe.status >= 400 || new URL(probe.url).protocol === "https:";
  add({ id: "https", category: "trust", weight: 3, status: rate(https_ && upgrades, https_), title: !https_ ? "The site is not secure" : upgrades ? "The site is served over HTTPS" : "The insecure version still opens",
    evidence: !https_ ? `${final.href} loads over plain HTTP.` : upgrades ? "Secure, with no insecure copy found." : "http:// does not redirect to https://.", why: "Browsers label insecure sites, and buyers leave.", fix: "Redirect every http:// address to https://." });
  const hsts = home.headers["strict-transport-security"];
  add({ id: "hsts", category: "trust", weight: 1, status: hsts ? "pass" : "warn", title: hsts ? "Browsers are told to stay on HTTPS" : "Browsers are not told to stay on HTTPS", evidence: hsts ? `Strict-Transport-Security: ${String(hsts).slice(0, 80)}` : "No Strict-Transport-Security header.",
    why: "Without it, a first visit can still start on the insecure address.", fix: "Send this header once every subdomain works over HTTPS.", code: "Strict-Transport-Security: max-age=31536000" });
  const tel = pages.some((p) => p.phone), mail = pages.some((p) => p.email), place = pages.some((p) => p.place);
  const got = [tel && "phone", mail && "email", place && "location"].filter(Boolean) as string[];
  add({ id: "contact", category: "trust", weight: 2, status: rate(got.length === 3, got.length > 0), title: got.length === 3 ? "Contact details are easy to verify" : "Some contact details are hard to find",
    evidence: got.length ? `Found: ${got.join(", ")}.${got.length < 3 ? ` Not found on the ${plural(pages.length, "page")} we read: ${["phone", "email", "location"].filter((g) => !got.includes(g)).join(", ")}.` : ""}` : `No phone, email or address found on the ${plural(pages.length, "page")} we read.`, why: "Engines cross-check a business against maps and directories before naming it.", fix: "Show the same name, address and phone in the footer, in structured data and on Google Business Profile." });
  const same = pages.some((p) => p.hasSameAs);
  add({ id: "sameas", category: "trust", weight: 1, status: rate(same, socials.length > 0), title: same ? "The business is linked to its other profiles" : socials.length ? "Your profiles are linked, but not in structured data" : "No links to social or map profiles in the HTML", evidence: same ? "sameAs is present in structured data." : socials.length ? `Linked on the page: ${socials.slice(0, 3).map((u) => new URL(u).host.replace(/^www\./, "")).join(", ")}. No sameAs in structured data.` : `None in the HTML of the ${plural(pages.length, "page")} we read.`,
    why: "These links help engines confirm that your site and your profiles are one company.", fix: "List your profile pages under sameAs in your business record.", code: socials.length && !same ? `"sameAs": ${JSON.stringify(socials, null, 2)}` : undefined });
  const about = pages.some((p) => p.about);
  add({ id: "about", category: "trust", weight: 1, status: about ? "pass" : "warn", title: about ? "There is a page about the company" : "No page about the company was found", evidence: about ? "Linked from this page." : "No link to an about, company or team page.",
    why: "For finance, property and health, engines look for who stands behind the claims.", fix: "Publish an about page with named people and their credentials." });

  /* SPEED */
  const kb = Math.round(home.bytes / 1024);
  // The first visit includes finding the server and can hit a cold cache. We take the fastest of three.
  const visits = [home.ttfb];
  for (let i = 0; i < 2 && inTime() && Math.min(...visits) >= 1000; i++) { const v = await fetchPublic(new URL(final.href), { timeout: 6000, maxBytes: 20_000 }).catch(() => null); if (v?.status === 200) visits.push(v.ttfb); }
  const ttfb = Math.min(...visits);
  add({ id: "ttfb", category: "speed", weight: 3, status: rate(ttfb < 1000, ttfb < 2500 || visits.length < 3), title: ttfb < 1000 ? "The server answers quickly" : "The server is slow to answer", evidence: `First byte after ${ttfb.toLocaleString("en-GB")} ms${visits.length > 1 ? `, the fastest of ${visits.length} visits` : ""}, measured from our server.`,
    why: "Everything else waits for this. Slow answers also reduce how much gets crawled.", fix: "Cache pages at the edge and serve static HTML where you can." });
  add({ id: "weight", category: "speed", weight: 1, status: rate(kb < 250, kb < 600), title: kb < 250 ? "The HTML is light" : "The HTML is heavy", evidence: `${kb.toLocaleString("en-GB")} KB before images and scripts.`, why: "Heavy HTML delays the first paint on mobile.", fix: "Remove inline data, repeated markup and embedded styles." });
  const blocking = $("head script[src]:not([async]):not([defer]):not([type=module]):not([nomodule])").filter((_, el) => /^$|^(text|application)\/(x-)?javascript$/i.test($(el).attr("type") ?? "")).length;
  add({ id: "blocking", category: "speed", weight: 2, status: rate(blocking === 0, blocking <= 2), title: blocking ? `${plural(blocking, "script holds", "scripts hold")} up the page` : "No script holds up the page", evidence: `${blocking} blocking of ${plural(scripts, "external script")}.`,
    why: "The browser shows nothing until these have loaded.", fix: "Add defer to scripts in the head.", code: '<script src="/app.js" defer></script>' });
  const compressed = !!home.headers["content-encoding"];
  add({ id: "compression", category: "speed", weight: 1, status: rate(compressed, kb < 20), title: compressed ? "Pages are compressed" : "Pages are sent uncompressed", evidence: compressed ? `Encoding: ${home.headers["content-encoding"]}.` : "No content-encoding header.", why: "Compression usually cuts HTML size by more than half.", fix: "Turn on Brotli or gzip at the server or CDN." });
  const viewport = attr('meta[name="viewport" i]');
  add({ id: "viewport", category: "speed", weight: 2, status: rate(!!viewport), title: viewport ? "The page is set up for phones" : "The page is not set up for phones", evidence: viewport ? "A viewport tag is set." : "No viewport tag was found.", why: "Google ranks the mobile version of a page.", fix: "Add a viewport tag.", code: '<meta name="viewport" content="width=device-width, initial-scale=1">' });

  const cache = String(home.headers["cache-control"] ?? "");
  const cached = !!(home.headers.etag || home.headers["last-modified"] || /max-age=[1-9]|s-maxage=[1-9]/.test(cache) || home.headers["x-vercel-cache"] || home.headers["cf-cache-status"] || home.headers.age);
  add({ id: "cache", category: "speed", weight: 1, status: cached ? "pass" : "warn", title: cached ? "Repeat visits can reuse the page" : "No caching headers were sent", evidence: cache ? `Cache-Control: ${cache.slice(0, 90)}` : cached ? "The response carries an ETag, a date or a cache header." : "No caching headers were sent.",
    why: "Crawlers come back often. Caching lets them check for changes without a full download.", fix: "Send an ETag or Last-Modified header, and cache public pages at the CDN." });
  const sized = seenImgs.filter((_, el) => !!($(el).attr("width") && $(el).attr("height")) || /aspect-ratio|position:\s*absolute|height:/i.test($(el).attr("style") ?? "")).length;
  add({ id: "sizes", category: "speed", weight: imgs ? 1 : 0, status: rate(sized === imgs, true), title: !imgs ? "No images to measure (not scored)" : sized === imgs ? "Images reserve their space" : `${plural(imgs - sized, "image states", "images state")} no size in the HTML`, evidence: `${sized} of ${plural(imgs, "image")} state a width and height.`,
    why: "The page can jump while images load, unless your CSS already reserves the space.", fix: "Set width and height on every image, in HTML or CSS." });
  const nodes = $("*").length, outside = [...new Set($("script[src],link[rel=stylesheet][href],iframe[src]").map((_, el) => { try { return new URL($(el).attr("src") ?? $(el).attr("href") ?? "", final).host; } catch { return ""; } }).get().filter((h) => h && h !== final.host))];
  add({ id: "dom", category: "speed", weight: 1, status: rate(nodes < 1500, nodes < 3000), title: nodes < 1500 ? "The page is simple to build" : "The page is complex to build", evidence: `${nodes.toLocaleString("en-GB")} HTML elements. ${outside.length ? `Files from ${plural(outside.length, "other host")}: ${outside.slice(0, 5).join(", ")}.` : "No scripts or styles from other hosts."}`,
    why: "Phones slow down on large pages, and each outside host adds a new connection.", fix: "Remove unused widgets and nested wrappers. Drop outside scripts nobody uses." });

  const txt = (v: unknown): string => typeof v === "string" ? v : Array.isArray(v) ? v.map(txt).filter(Boolean).slice(0, 4).join(", ") : v && typeof v === "object" ? ["streetAddress", "postalCode", "addressLocality", "addressCountry", "name"].map((k) => txt((v as Record<string, unknown>)[k])).filter(Boolean).join(", ") : "";
  const fact = (label: string, key: string, fall?: string | null): Tech["entity"][number] => { const v = clean(txt(orgNode?.[key])).slice(0, 160); return v ? { label, value: v, source: "schema" } : fall ? { label, value: clean(fall).slice(0, 160), source: "text" } : { label, value: "", source: "" }; };
  const tech: Tech = {
    hops: home.hops, linksTested: statuses.length, broken: broken.map(({ path, status }) => ({ path, status })), outline: page.outline.slice(0, 40), passages: passages.slice(0, 4),
    response: [
      { label: "Status", value: `HTTP ${home.status}` }, { label: "First byte", value: `${ttfb} ms`, note: "From our server, not from a phone" }, { label: "HTML size", value: `${kb} KB`, note: "Unpacked, before images and scripts" },
      { label: "Compression", value: String(home.headers["content-encoding"] ?? "none") }, { label: "Server", value: String(home.headers.server ?? "not stated").slice(0, 60) }, { label: "Cache-Control", value: (cache || "not set").slice(0, 100) },
      { label: "Robots header", value: String(home.headers["x-robots-tag"] ?? "not set").slice(0, 100) }, { label: "HSTS", value: String(hsts ?? "not set").slice(0, 80) }, { label: "Canonical", value: canonical ? canonical.slice(0, 140) : "not set" },
      { label: "Sitemap", value: mapOk ? `${new URL(map!.url).pathname}, ${plural(mapCount, "entry", "entries")}` : "not found" }, { label: "Elements", value: nodes.toLocaleString("en-GB") }, { label: "Scripts", value: `${scripts}, ${blocking} blocking` },
    ],
    entity: [
      fact("Name", "name", attr('meta[property="og:site_name"]')), { label: "Type", value: orgNode ? txt(orgNode["@type"]).slice(0, 80) : "", source: orgNode ? "schema" : "" }, fact("Address", "address", place ? "A place is named in the text, with no full address record" : null),
      fact("Phone", "telephone", phone), fact("Email", "email", email), fact("Profiles", "sameAs"), fact("Opening hours", "openingHours"), { label: "Language", value: lang, source: lang ? "text" : "" },
    ],
    pages: [home, ...raw.filter((r): r is Fetched => !!r)].filter((r, i, a) => a.findIndex((x) => x.url === r.url) === i).map((r) => { const p = pages.find((x) => x.url === r.url); return { path: new URL(r.url).pathname, status: r.status, title: p?.title.length ?? 0, description: p?.description.length ?? 0, words: p?.words ?? 0, h1: p?.h1.length ?? 0, schema: p?.schemaTypes.length ?? 0, ttfb: r.ttfb }; }).slice(0, 10),
  };

  // On a page that needs JavaScript, "missing" only means "not in the HTML". Visitors may well see it, so it is not held against the site twice.
  if (thin) for (const c of checks) if (["h1", "headings", "links", "alt", "outline", "landmarks", "sizes", "questions", "figures", "contact", "about", "sameas", "schema-full"].includes(c.id) && c.status !== "pass")
    Object.assign(c, { status: "pass", weight: 0, title: "Hidden behind JavaScript, so not judged (not scored)", evidence: "The HTML does not contain this part of the page." });

  const facts: Facts = {
    url: start.href, finalUrl: home.url, host: final.host, title: page.title, description: page.description, h1: page.h1.slice(0, 5), h2: page.h2.slice(0, 20), words: page.words, lang,
    schemaTypes: types, ttfb, htmlKb: kb, pagesRead: pages.map((p) => ({ url: p.url, title: p.title, words: p.words })), bots: bots.map(({ name, owner, allowed }, i) => ({ name, owner, allowed, http: door[i] })),
  };
  return { report: score(facts, checks, tech), pages };
}

export function score(facts: Facts, checks: Check[], tech: Tech): Report {
  const { score, categories } = total(checks);
  return { facts, checks, tech, score, categories };
}

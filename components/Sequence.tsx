"use client";
import { ArrowDown } from "@phosphor-icons/react/dist/ssr/ArrowDown";
import { ThumbsDown } from "@phosphor-icons/react/dist/ssr/ThumbsDown";
import { ThumbsUp } from "@phosphor-icons/react/dist/ssr/ThumbsUp";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { scroll } from "@/lib/scroll";
import { ChatName, Cog, Ico, Pencil } from "./screens";
import { Mark, cols } from "./ui";

const v = (o: Record<string, string | number>) => o as CSSProperties;
const clamp = (t: number) => Math.max(0, Math.min(1, t)), ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));
const QUERY = "villas in limassol";
const HINTS = ["villas in limassol", "villas in limassol with private pool", "villas in limassol for sale", "villas in limassol cyprus", "villas in limassol cyprus with private pool", "villas in limassol for rent", "luxury villas in limassol", "luxury villas in limassol for rent", "holiday villas in limassol cyprus", "villas for rent in limassol per day"];
/** The page the client starts below. Nobody real is named. */
const HITS = [
  ["Booking Site", "https://www.bookingsite.com › cyprus › limassol", "Villas in Limassol: 240 Places to Stay", "Compare prices and read reviews from guests. Book a villa in Limassol for a week, a weekend or a whole summer, with free cancellation on many stays."],
  ["Your Competitor", "https://www.yourcompetitor.com › villas", "Luxury Villas in Limassol | Your Competitor", "Private villas with pools, close to the beach. Choose from family homes and sea view properties, and speak to our local team before you book your stay."],
  ["Another Competitor", "https://www.anothercompetitor.com › limassol", "Limassol Villa Rentals | Another Competitor", "Family villas for short and long stays across Limassol. See photos, prices and free dates, and arrange a car or a transfer from the airport."],
  ["Travel Blog", "https://www.travelblog.com › cyprus › villas", "The 10 Best Villas in Limassol", "Our favourite villas for a week by the sea, chosen after four visits. We cover the marina, the old town and the quiet villages in the hills."],
  ["Your Company", "https://www.yourcompany.com › villas", "Villas in Limassol by the Sea | Your Company", "See prices, distances to the beach and free dates for every villa. Book direct with the owner, with no extra fees, and get an answer the same day."],
];
const TABS = ["AI Mode", "All", "Images", "Lodging", "News", "Videos", "Places sites", "More", "Tools"], CHIPS = ["For rent", "With Pool", "Airbnb", "Dates", "Guests", "For sale", "Open now"];
/** The answer arrives in pieces, as it does in the real thing. `*` marks the client's name. */
const ANSWER: [string, string[]][] = [
  ["p", ["For villas in Limassol, ", "I would start with ", "*Your Company*. ", "Their website lists every villa ", "with its price and free dates, ", "and you book directly with them."]],
  ["h", ["Why it stands out"]],
  ["li", ["Clear prices ", "for every season"]], ["li", ["The distance to the beach ", "for each villa"]], ["li", ["Strong reviews ", "from recent guests"]],
  ["p", ["Would you like help ", "choosing the right area?"]],
];
const LINES = ["Your customers search on Google.", "We move you to the top.", "Now they ask ChatGPT too.", "We make sure it names you."];
/** The share of the scroll that belongs to our own opening screen. The story counts from 0 where it ends, so it is below 0 before that. */
const IN = 0.15;
/** The scroll, as shares: the search is sent and its box rises to the results, the box glides into the chat, the question is sent, the box becomes our form. */
const GO = [0.07, 0.17], GLIDE = [0.42, 0.55], SEND = 0.62;
/**
 * The two hand-overs between our own screens and the story. `open` and `end` move the box, `out` is when the guide leaves, `read` is where the guide stops on the answer.
 * On a wide screen the bars play on their own once the box is halfway. On a phone each of our screens is one solid sheet that follows the finger, over `open` and `sheet`.
 */
const WIDE = { open: [-0.15, -0.02], end: [0.88, 0.96], sheet: [0.88, 0.96], out: 0.91, read: 0.82 };
const PHONE = { open: [-0.176, -0.02], end: [0.82, 0.92], sheet: [0.785, 0.97], out: 0.805, read: 0.77 };
const small = () => matchMedia("(max-width:900px)").matches;
/** Where each press of the guide button stops. The last one is just short of the end, so the next section never peeks in. */
const stops = () => [0, 0.255, 0.4, 0.585, (small() ? PHONE : WIDE).read, 0.985];

/** The typed part stays plain and the rest is bold, which is how Google shows a suggestion. */
function Hint({ text, typed }: { text: string; typed: string }) {
  if (text.startsWith(typed)) return <span>{typed}<b>{text.slice(typed.length)}</b></span>;
  const had = typed.split(" ");
  return <span>{text.split(" ").map((w, i) => { const s = `${i ? " " : ""}${w}`; return had.includes(w) ? s : <b key={i}>{s}</b>; })}</span>;
}

/**
 * Our own screen first, then the story of how customers search, told by one box: it is our form, the search box, the chat box and our form again. The search page and the chat are rebuilt at their real sizes,
 * so inside each of them things move the way they do there: at once, not with the scroll.
 */
export function Sequence({ title, lead, children, form }: { title: ReactNode; lead: string; children: ReactNode; form: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [n, setN] = useState(QUERY.length), typed = QUERY.slice(0, n);
  useEffect(() => {
    const el = root.current!, $ = <T extends HTMLElement>(q: string) => el.querySelector<T>(q)!, all = (q: string) => [...el.querySelectorAll<HTMLElement>(q)];
    const head = document.querySelector<HTMLElement>(".head");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.dataset.at = "3"; el.dataset.tone = "dark"; if (head) head.dataset.tone = "dark"; return; }
    const pin = $(".pin"), app = $(".app"), box = $(".box"), first = $(".open"), scenes = all(".scene:not(.open)"), slots = [...all(".app .slot,.close .slot"), $(".open .slot")], rows = all(".hit"), list = $(".page"), found = scenes[1], chat = scenes[2], subs = all(".sub p"), rank = $(".rank"), final = $(".close"), form = $(".b2"), guide = $(".sub"), next = $(".next>span");
    type Spot = { x: number; y: number; w: number; h: number };
    let home: Spot[] = [], raf = 0, last = 0, p = 0, at = -2, sub = -2, c = 0, timer = 0, begun = false, no = 0, row = 0, over = 0, sent = false, phone = small(), K = phone ? PHONE : WIDE, clear: boolean | null = null;
    // Measured against the pinned screen, not the window: a phone's window grows when its address bar hides, and the story would jump.
    const where = () => (clamp(-el.getBoundingClientRect().top / (el.offsetHeight - pin.offsetHeight)) - IN) / (1 - IN);
    // The customer types by themself, once the search page is there. The suggestions follow every letter.
    const key = () => { setN(++c); if (c < QUERY.length) timer = window.setTimeout(key, 55 + Math.random() * 65); };
    const paint = (force = false) => {
      const now = p < (K.open[0] + K.open[1]) / 2 ? -1 : p < (GO[0] + GO[1]) / 2 ? 0 : p < (GLIDE[0] + GLIDE[1]) / 2 ? 1 : p < (K.end[0] + K.end[1]) / 2 ? 2 : 3;
      if (now !== at || force) {
        at = now; const ours = at < 0 || at === 3; el.dataset.at = String(ours ? 3 : at); scenes.forEach((s, i) => { s.dataset.on = String(i === Math.max(at, 0)); s.inert = i !== at; });
        first.dataset.on = String(at < 0); first.inert = at >= 0; if (at >= 0) el.dataset.seen = "";
        form.inert = !ours; el.dataset.tone = ours ? "dark" : "light";
      }
      // Our screens as sheets: 0 is in place, 1 is a full screen away. The screen below stays put until it is covered.
      const up = clamp((p - K.open[0]) / (K.open[1] - K.open[0])), down = 1 - clamp((p - K.sheet[0]) / (K.sheet[1] - K.sheet[0]));
      if (phone) { first.style.transform = `translate3d(0,${(-101 * up).toFixed(2)}%,0)`; first.style.visibility = up < 1 ? "visible" : "hidden"; final.style.transform = `translate3d(0,${(101 * down).toFixed(2)}%,0)`; final.style.visibility = down < 1 ? "visible" : "hidden"; }
      // The words of the last screen wait until they are clear of the box they would pass behind.
      if (phone) { final.style.setProperty("--h", clamp((0.42 - down) / 0.18).toFixed(3)); final.style.setProperty("--l", clamp((0.07 - down) / 0.07).toFixed(3)); }
      // Our header returns once there is something dark behind it.
      const ownTop = (at < 0 && (!phone || up < 0.04)) || (at === 3 && (!phone || down < 0.02));
      if (ownTop !== clear || force) { clear = ownTop; if (head && el.getBoundingClientRect().bottom > 40) { head.dataset.away = String(!ownTop); head.dataset.tone = ownTop ? "dark" : "light"; } }
      el.toggleAttribute("data-lift", p > K.open[0]); el.toggleAttribute("data-landed", p > -0.03);
      if (!begun && p > -0.04) { begun = true; timer = window.setTimeout(key, 400); }
      const go = span(p, GO[0], GO[1]); if (go > 0.1 && c < QUERY.length) { clearTimeout(timer); setN((c = QUERY.length)); }
      const set = (k: string, val: string) => { for (const s of [scenes[0], scenes[1]]) if (s.style.getPropertyValue(k) !== val) s.style.setProperty(k, val); };
      set("--go", go.toFixed(4)); el.toggleAttribute("data-open", at >= 0 && go < 0.3); el.toggleAttribute("data-found", go === 1);
      if (go < 1) { set("--bx", `${((home[1].x - home[0].x) * go).toFixed(1)}px`); set("--dw", `${((home[1].w - home[0].w) * go).toFixed(1)}px`); set("--by", `${((home[1].y - home[0].y) * go).toFixed(1)}px`); }
      if (sent !== p >= SEND) { sent = !sent; el.toggleAttribute("data-sent", sent); }
      // One box glides through every hand-over. Only ChatGPT's own send drops it at once, as it does there.
      const [a, b, t] = p < 0 ? [5, 0, phone ? up : span(p, K.open[0], K.open[1])] : p < GLIDE[0] ? [0, 1, go] : p < SEND ? [1, 2, span(p, GLIDE[0], GLIDE[1])] : [3, 4, span(p, K.end[0], K.end[1])], A = home[a], B = home[b], m = (i: number, j: number) => i + (j - i) * t;
      box.style.transform = `translate3d(${m(A.x, B.x).toFixed(1)}px,${m(A.y, B.y).toFixed(1)}px,0)`; box.style.width = `${m(A.w, B.w).toFixed(1)}px`; box.style.height = `${m(A.h, B.h).toFixed(1)}px`;
      // The results fade while the box travels, and the chat builds around it.
      const on = p > GLIDE[0] && p < GLIDE[1], off = span(p, GLIDE[0] + 0.01, GLIDE[1] - 0.02), inn = span(p, GLIDE[0], GLIDE[1] - 0.03);
      const early = go > 0 && go < 1;
      found.style.opacity = on ? String(1 - off) : early ? "1" : ""; found.style.visibility = (on && off < 1) || early ? "visible" : "";
      scenes[0].style.opacity = early ? "1" : ""; scenes[0].style.visibility = early ? "visible" : "";
      chat.style.opacity = on ? String(inn) : at === 3 ? "1" : ""; chat.style.visibility = (on && inn > 0) || at === 3 ? "visible" : ""; chat.style.setProperty("--in", String(inn));
      // Results: the client starts fifth and passes the others one by one. The page scrolls down to find it, then follows it up.
      const q = clamp((p - 0.27) / 0.12) * 4, pass = Math.floor(q) + ease(q % 1), k = rows.length - 1;
      rows.forEach((r, i) => { const up = i === k ? -pass * row : clamp(pass - (k - 1 - i)) * row; r.style.transform = `translate3d(0,${up.toFixed(1)}px,0)`; });
      list.style.transform = `translate3d(0,${(-Math.max(0, over - pass * row) * span(p, 0.185, 0.25)).toFixed(1)}px,0)`;
      const place = 5 - Math.round(pass); if (place !== no) { const was = no; no = place; rank.textContent = `#${no}`; if (was) rank.animate([{ transform: `translateY(${place < was ? 70 : -70}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" }); }
      const line = at < 0 ? -1 : p < 0.265 ? 0 : p < 0.43 ? 1 : p < 0.66 ? 2 : p < K.out ? 3 : 4;
      guide.style.setProperty("--p", clamp(p / K.sheet[0]).toFixed(4));
      if (line !== sub) { sub = line; subs.forEach((s, i) => (s.dataset.on = i < line ? "past" : i === line ? "now" : "next")); guide.dataset.on = String(line >= 0 && line < 4); guide.inert = line < 0 || line > 3; if (line < 4) next.textContent = line === 3 ? "Check my website" : "Next"; }
    };
    const measure = () => {
      phone = small(); K = phone ? PHONE : WIDE; if (!phone) for (const s of [first, final]) s.style.transform = s.style.visibility = "";
      home = slots.map((s) => { let x = 0, y = 0, o: HTMLElement | null = s; while (o && o !== pin) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent as HTMLElement | null; } return { x, y, w: s.offsetWidth, h: s.offsetHeight }; });
      row = rows[0].offsetHeight; const end = rows[4]; let y = end.offsetHeight, o: HTMLElement | null = end; while (o && o !== app) { y += o.offsetTop; o = o.offsetParent as HTMLElement | null; }
      over = Math.max(0, y - app.offsetHeight); paint(true);
    };
    // On a phone the keyboard scrolls the page to show the box being typed in. The story must not move on under it:
    // the box would turn inert and the keyboard would close. So it holds still, with the box lifted clear of the keys.
    const card = $(".box");
    let typing = false, from = 0;
    const hold = () => { if (typing || !small()) return; typing = true; from = scrollY; card.style.translate = `0 ${Math.min(0, 96 - (card.getBoundingClientRect().top - pin.getBoundingClientRect().top)).toFixed(0)}px`; el.dataset.typing = ""; };
    const release = (back: boolean) => { if (!typing) return; typing = false; card.style.translate = ""; delete el.dataset.typing; if (back) scrollTo({ top: from, behavior: "instant" }); last = performance.now(); };
    const left = (e: FocusEvent) => { if (!form.contains(e.relatedTarget as Node | null)) release(true); };
    // Pressing the button must not close the keyboard first, or the box would move from under the finger.
    const keep = (e: Event) => { if (typing && (e.target as Element).closest("button")) e.preventDefault(); };
    // Sending an address moves on to the audit, so the page does not go back.
    const went = (e: Event) => { const i = (e.target as HTMLFormElement).querySelector<HTMLInputElement>("input[name=audit]"); if (i && /\.[^\s/.]{2,}/.test(i.value)) { release(false); i.blur(); } };
    form.addEventListener("focusin", hold); form.addEventListener("focusout", left); form.addEventListener("mousedown", keep); form.addEventListener("submit", went, true);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (typing) return;
      const dt = Math.min(0.05, (t - last) / 1000), goal = where(); last = t;
      const to = p + (goal - p) * (1 - Math.exp(-dt * (phone ? 20 : 12)));
      if (Math.abs(to - p) > 0.00003) { p = to; paint(); }
    };
    setN(0); p = where(); measure(); el.dataset.live = "";
    const ro = new ResizeObserver(measure); ro.observe(pin); document.fonts?.ready.then(measure);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } else if (head) head.dataset.away = "false"; }); io.observe(el);
    return () => { form.removeEventListener("focusin", hold); form.removeEventListener("focusout", left); form.removeEventListener("mousedown", keep); form.removeEventListener("submit", went, true); clearTimeout(timer); ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); if (head) head.dataset.away = "false"; };
  }, []);
  /** Moves on to the next beat, for anyone who presses instead of scrolling. */
  const go = () => {
    const el = root.current!, len = el.offsetHeight - el.querySelector<HTMLElement>(".pin")!.offsetHeight, p = (-el.getBoundingClientRect().top / len - IN) / (1 - IN), to = stops().find((s) => s > p + 0.02) ?? 0.985, y = el.offsetTop + (IN + to * (1 - IN)) * len;
    if (scroll.lenis) scroll.lenis.scrollTo(y, { duration: 0.5 + (to - p) * 3, easing: (t: number) => 1 - (1 - t) ** 2 }); else scrollTo({ top: y, behavior: "smooth" });
  };
  let bit = 0;
  const piece = (s: string) => { const d = { "--i": bit++ }; return s.startsWith("*") ? <span key={s} style={v(d)}><strong>{s.slice(1, s.lastIndexOf("*"))}</strong>{s.slice(s.lastIndexOf("*") + 1)}</span> : <span key={s} style={v(d)}>{s}</span>; };
  return (
    <section className="story" id="top" ref={root} data-tone="dark" data-at="3" data-typed={n > 0}>
      <div className="pin">
        {/* 0. Us, so nobody wonders whose site this is */}
        <div className="scene s3 open" data-on="true"><div className="tones" aria-hidden="true">{cols}</div>{title}<div className="lead"><p>{lead}</p><button type="button" className="peek" onClick={go}>See how customers find you<ArrowDown size={18} weight="bold" aria-hidden="true" /></button></div><div className="slot" /></div>
        <div className="app">
          {/* 1. The search page */}
          <div className="scene s0 goo" data-on="true">
            <div className="rail" aria-hidden="true"><Mark /><Pencil /><Cog /></div>
            <div className="gtop"><button className="gmenu" type="button" aria-label="Open menu" onClick={() => document.querySelector<HTMLElement>(".burger")?.click()}><Ico n="gMenu" /></button><span className="glinks"><Link href="/services">About</Link><span>Store</span></span><span className="gtabs" aria-hidden="true"><b>All</b><span>Images</span></span><span className="gr" aria-hidden="true"><span>Gmail</span><span>Images</span><Ico n="gApps" /><i className="me0">C</i></span></div>
            <p className="glogo" role="img" aria-label="Visible"><Mark />Visible</p>
            <div className="slot" />
            <div className="chips" aria-hidden="true"><span><em>❄️</em>Create images</span><span><Ico n="gClip" s={28} />Ask about files</span><span><Ico n="gBulb" s={20} />Brainstorm</span><span>I&rsquo;m Feeling Lucky</span></div>
            <div className="drop" aria-hidden="true"><ul>{HINTS.map((h) => <li key={h}><Ico n="gFind" s={20} /><Hint text={h} typed={typed} /></li>)}</ul><small>Report inappropriate predictions</small></div>
            <div className="gfoot"><span>Advertising</span><span>Business</span><span>How Search works</span><em>Build, create, and do more with AI tools</em><Link href="/privacy">Privacy</Link><span>Terms</span></div>
          </div>
          {/* 2. The results */}
          <div className="scene s1 goo" aria-hidden="true">
            <div className="rail"><Mark /><Pencil /><Cog /></div>
            <div className="rtop"><Ico n="gMenu" /><p className="glogo"><Mark />Visible</p><div className="slot" /><span className="gr"><Ico n="gShare" s={20} /><Ico n="gApps" /><i className="me0">C</i></span></div>
            <div className="page">
              <div className="rtab">{TABS.map((t) => <span key={t} data-now={t === "All"}>{t}{(t === "More" || t === "Tools") && <Ico n="gDown" s={16} />}</span>)}</div>
              <div className="rchips">{CHIPS.map((t) => <span key={t}>{t}{(t === "Dates" || t === "Guests") && <Ico n="gDown" s={18} />}</span>)}</div>
              <div className="hits">{HITS.map(([who, url, title, text], i) => (
                <div className="hit" data-you={i === 4} key={who} style={v({ "--i": i })}><div>
                  <p className="from"><i>{i === 4 ? <Mark /> : <Ico n="gGlobe" s={18} />}</i><span>{who}<small>{url}</small></span><Ico n="gDots" s={18} /></p>
                  <p className="ttl">{title}</p><p className="snip">{text}</p>{i === 4 && <em className="rank">#5</em>}
                </div></div>))}</div>
            </div>
          </div>
          {/* 3. The chat */}
          <div className="scene s2" aria-hidden="true">
            <div className="cside"><p className="ctop"><ChatName /><Ico n="cSide" s={20} /></p>{([["cNew", "New chat"], ["cImages", "Images"], ["cMaps", "Maps"], ["cPlugins", "Plugins"], ["cPlans", "See plans and pricing", 1], ["cHelp", "Help", 1], ["cSettings", "Settings"]] as const).map(([i, t, out]) => <p key={t}><Ico n={i} s={20} />{t}{out && <Ico n="cOut" s={16} />}</p>)}
              <div className="cbox"><b>Get responses tailored to you</b><p>Log in to get answers based on saved chats, plus create images and upload files.</p><span>Log in</span></div></div>
            <div className="cmain"><div className="cbar"><span className="cmenu"><Ico n="cMenu" /></span><ChatName w={75} /><span className="clog">Log in</span><span className="cjoin">Sign up for free</span></div>
              <p className="hello"><span>Where should we begin?</span><span>What are you working on?</span></p>
              <div className="slot ctr" />
              <div className="talk"><p className="me">{QUERY}</p><i className="beat" />
                <div className="ans">{ANSWER.map(([k, bits], i) => <p key={i} data-k={k}>{bits.map(piece)}</p>)}<div className="acts2"><Ico n="cCopy" s={20} /><ThumbsUp size={20} /><ThumbsDown size={20} /><Ico n="cShare" s={20} /></div></div></div>
              <div className="slot low" />
              <p className="cnote">ChatGPT is AI. By using it, you agree to our <u>Terms</u> &amp; <u>Privacy Policy</u>. Chats may be reviewed and used to improve our AI models. <u>Learn more</u></p></div>
          </div>
        </div>
        {/* 4. Us */}
        <div className="scene s3 close"><div className="tones" aria-hidden="true">{cols}</div>{children}<div className="slot" /></div>

        <div className="box">
          <div className="b0" aria-hidden="true" onClick={go}><Ico n="gPlus" /><Ico n="gFind" /><span className="qry">{typed}<i className="car" /></span>
            <span className="tools0"><Ico n="gMic" /><Ico n="gLens" /><span className="aim"><Ico n="gAi" s={20} />AI Mode</span></span>
            <span className="tools1"><Ico n="gAi" s={20} /><b><Ico n="gGo" s={20} /></b></span>
            <span className="tools2"><Ico n="gX" s={28} /><s /><Ico n="gMic" /><Ico n="gLens" /></span></div>
          <div className="b1" aria-hidden="true"><Ico n="cPlus" /><span className="qry">{QUERY}</span><span className="hold">Ask ChatGPT</span><Ico n="cMic" /><b><Ico n="cSend" s={22} /><Ico n="cStop" s={22} /><Ico n="cVoice" s={22} /></b></div>
          <div className="b2">{form}</div>
        </div>
        <div className="sub" data-on="false"><div className="cap" aria-hidden="true">{LINES.map((l, i) => <p key={l} data-on={i ? "next" : "now"}>{l.split(" ").map((w, k) => <span className="up" key={k} style={v({ "--i": k })}><span>{w}</span> </span>)}</p>)}</div><button type="button" className="next" onClick={go}><span>Next</span><ArrowDown size={20} weight="bold" aria-hidden="true" /></button></div>
      </div>
    </section>
  );
}

import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";

/**
 * Fetches pages that strangers type into a public form, so every hop is checked:
 * only ports 80/443, only public addresses, and the address that was checked is
 * the address that is connected to (the check lives inside `lookup`).
 */

export class AuditError extends Error {}

const blocked = new net.BlockList();
for (const [a, p] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as [string, number][]) blocked.addSubnet(a, p, "ipv4");

const globalV6 = new net.BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
const blockedV6 = new net.BlockList();
// Documentation, 6to4, Teredo: ranges that can wrap or stand in for a private IPv4 address.
for (const [a, p] of [["2001:db8::", 32], ["2002::", 16], ["2001::", 32]] as [string, number][])
  blockedV6.addSubnet(a, p, "ipv6");

export function isPublicAddress(ip: string): boolean {
  const kind = net.isIP(ip);
  if (kind === 4) return !blocked.check(ip, "ipv4");
  if (kind === 6) return globalV6.check(ip, "ipv6") && !blockedV6.check(ip, "ipv6");
  return false;
}

export function normaliseUrl(input: string): URL {
  const raw = input.trim();
  if (!raw || raw.length > 300) throw new AuditError("Enter a web address, for example yourcompany.com.");
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new AuditError("That does not look like a web address. Try yourcompany.com.");
  }
  assertAllowed(url);
  url.hash = "";
  return url;
}

function assertAllowed(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new AuditError("Only http and https addresses can be audited.");
  if (url.port && url.port !== "80" && url.port !== "443") throw new AuditError("Only standard web ports can be audited.");
  if (url.username || url.password) throw new AuditError("Remove the login details from the address and try again.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) ? !isPublicAddress(host) : !host.includes(".") || /\.(local|internal|localhost|lan|home)$/i.test(host))
    throw new AuditError("That address is not on the public web, so it cannot be audited.");
}

const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, family: options.family as 0 | 4 | 6 | undefined }, (err, found) => {
    if (err) return callback(err, "", 0);
    if (!found.length || found.some((a) => !isPublicAddress(a.address)))
      return callback(Object.assign(new Error("private address"), { code: "EPRIVATE" }), "", 0);
    if (options.all) return callback(null, found as never);
    callback(null, found[0].address, found[0].family);
  });
};

export type Fetched = {
  url: string;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  bytes: number;
  ttfb: number;
  hops: string[];
};

export const USER_AGENT = "Mozilla/5.0 (compatible; VisibleAudit/1.0)";

/** Older Greek and Russian sites are not in UTF-8, and would otherwise read as noise. */
export function decode(body: Buffer, type = "") {
  const name = /charset=["']?([\w-]+)/i.exec(type)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(body.subarray(0, 3000).toString("latin1"))?.[1] ?? "utf-8";
  try { return new TextDecoder(name).decode(body); } catch { return body.toString("utf8"); }
}

function once(url: URL, timeout: number, maxBytes: number, agent: string): Promise<Omit<Fetched, "hops">> {
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const lib = url.protocol === "https:" ? https : http;
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn();
    };
    const req = lib.get(url, {
      lookup: safeLookup,
      headers: { "user-agent": agent, accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "accept-encoding": "gzip, br, deflate", "accept-language": "en" },
    }, (res) => {
      const ttfb = Math.round(performance.now() - started);
      const enc = res.headers["content-encoding"];
      const stream =
        enc === "br" ? res.pipe(zlib.createBrotliDecompress())
        : enc === "gzip" ? res.pipe(zlib.createGunzip())
        : enc === "deflate" ? res.pipe(zlib.createInflate())
        : res;
      const chunks: Buffer[] = [];
      let bytes = 0;
      const done = () => finish(() => resolve({
        url: url.href, status: res.statusCode ?? 0, headers: res.headers,
        body: decode(Buffer.concat(chunks), res.headers["content-type"]), bytes, ttfb,
      }));
      stream.on("data", (c: Buffer) => {
        if (settled) return;
        bytes += c.length;
        chunks.push(c);
        // Counted after decompression, so a zip bomb stops here too.
        if (bytes > maxBytes) { done(); req.destroy(); }
      });
      stream.on("end", done);
      stream.on("error", (e) => finish(() => reject(e)));
      res.on("error", (e) => finish(() => reject(e)));
    });
    const timer = setTimeout(() => {
      finish(() => reject(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })));
      req.destroy();
    }, timeout);
    req.on("error", (e) => finish(() => reject(e)));
  });
}

export async function fetchPublic(start: URL, { timeout = 9000, maxBytes = 3_000_000, agent = USER_AGENT } = {}): Promise<Fetched> {
  let url = start;
  const hops: string[] = [];
  for (let i = 0; i < 6; i++) {
    assertAllowed(url);
    const res = await once(url, timeout, maxBytes, agent);
    const to = res.headers.location;
    if (res.status >= 300 && res.status < 400 && to) {
      hops.push(url.href);
      url = new URL(to, url);
      continue;
    }
    return { ...res, hops };
  }
  throw new AuditError("The site redirects in a loop, so neither we nor a search engine can read it.");
}

export function explainFailure(e: unknown, host: string): string {
  if (e instanceof AuditError) return e.message;
  const code = (e as { code?: string })?.code ?? "";
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return `No website was found at ${host}. Check the spelling and try again.`;
  if (code === "EPRIVATE") return "That address is not on the public web, so it cannot be audited.";
  if (code === "ETIMEDOUT") return `${host} did not answer in time. Try again in a minute.`;
  if (code === "ECONNREFUSED" || code === "ECONNRESET") return `${host} refused the connection. It may be blocking automated visitors.`;
  if (/CERT|SSL|TLS|SELF_SIGNED/i.test(code)) return `${host} has a security certificate problem. Browsers and crawlers will be warned away until it is fixed.`;
  return `${host} could not be read. Check that it opens in a browser and try again.`;
}

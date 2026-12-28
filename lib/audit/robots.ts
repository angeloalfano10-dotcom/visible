export const AI_BOTS = [
  { name: "Googlebot", owner: "Google Search", core: true },
  { name: "Bingbot", owner: "Bing and Copilot", core: true },
  { name: "OAI-SearchBot", owner: "ChatGPT search", core: true },
  { name: "GPTBot", owner: "OpenAI training", core: false },
  { name: "PerplexityBot", owner: "Perplexity", core: true },
  { name: "Claude-SearchBot", owner: "Claude search", core: true },
  { name: "ClaudeBot", owner: "Anthropic training", core: false },
  { name: "Google-Extended", owner: "Gemini training", core: false },
] as const;

type Group = { agents: string[]; rules: { allow: boolean; path: string }[] };

export function parseRobots(text: string) {
  const groups: Group[] = [];
  const sitemaps: string[] = [];
  let current: Group | null = null;
  let collectingAgents = false;
  for (const line of text.split(/\r?\n/)) {
    const clean = line.replace(/#.*/, "").trim();
    const at = clean.indexOf(":");
    if (at < 1) continue;
    const key = clean.slice(0, at).trim().toLowerCase();
    const value = clean.slice(at + 1).trim();
    if (key === "user-agent") {
      if (!collectingAgents || !current) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      collectingAgents = true;
    } else if (key === "allow" || key === "disallow") {
      collectingAgents = false;
      if (value) current?.rules.push({ allow: key === "allow", path: value });
    } else if (key === "sitemap") sitemaps.push(value);
  }
  return { groups, sitemaps };
}

function matches(pattern: string, path: string) {
  const anchored = pattern.endsWith("$");
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split("*");
  // Hand-rolled instead of a RegExp: patterns come from strangers' files.
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    if (anchored && i === parts.length - 1) return path.length - parts[i].length >= at && path.endsWith(parts[i]);
    const next = path.indexOf(parts[i], at);
    if (next < 0) return false;
    at = next + parts[i].length;
  }
  return !anchored || at === path.length;
}

/** Longest matching rule wins; on a tie, allow wins (RFC 9309). */
export function isAllowed(robots: ReturnType<typeof parseRobots>, bot: string, path: string) {
  const name = bot.toLowerCase();
  const own = robots.groups.filter((g) => g.agents.includes(name));
  const groups = own.length ? own : robots.groups.filter((g) => g.agents.includes("*"));
  let best = { len: -1, allow: true };
  for (const r of groups.flatMap((g) => g.rules))
    if (matches(r.path, path) && (r.path.length > best.len || (r.path.length === best.len && r.allow)))
      best = { len: r.path.length, allow: r.allow };
  return best.allow;
}

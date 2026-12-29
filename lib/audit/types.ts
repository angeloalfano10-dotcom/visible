export const CATEGORIES = [
  { id: "access", name: "Access", asks: "Can search and AI crawlers get in?", tests: ["robots.txt rules for 8 crawlers", "Live test at the server door", "Noindex tags and headers", "Text without JavaScript", "Snippet limits", "Redirect chains"] },
  { id: "indexing", name: "Indexing", asks: "Is it clear which page to rank?", tests: ["Title", "Meta description", "Canonical address", "XML sitemap", "Language", "Language versions", "Repeated titles", "Missing pages", "One main address"] },
  { id: "content", name: "Content", asks: "Is there enough to quote?", tests: ["Main heading", "Depth of text", "Subheadings", "Heading order", "Image descriptions", "Links into the site", "Broken links"] },
  { id: "structure", name: "Structure", asks: "Can a machine parse it?", tests: ["Business schema", "Schema completeness", "Schema errors", "Share previews", "Page landmarks"] },
  { id: "answers", name: "AI answers", asks: "Would an AI engine cite it?", tests: ["Buyer questions", "Checkable figures", "Quotable passages", "Dates", "llms.txt"] },
  { id: "trust", name: "Trust", asks: "Is the business verifiable?", tests: ["HTTPS", "Strict transport security", "Contact details", "Linked profiles", "About page"] },
  { id: "speed", name: "Speed", asks: "Does it respond quickly?", tests: ["Server response", "HTML weight", "Blocking scripts", "Compression", "Caching", "Phone setup", "Image sizes", "Page complexity"] },
] as const;
export const TESTS = CATEGORIES.reduce((n, c) => n + c.tests.length, 0);
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type Status = "pass" | "warn" | "fail";

export type Check = {
  id: string;
  category: CategoryId;
  title: string;
  status: Status;
  /** 0 = shown but not scored, 1 = small, 2 = medium, 3 = large */
  weight: 0 | 1 | 2 | 3;
  evidence: string;
  why?: string;
  fix?: string;
  code?: string;
};

export type Facts = {
  url: string;
  finalUrl: string;
  host: string;
  title: string;
  description: string;
  h1: string[];
  h2: string[];
  words: number;
  lang: string;
  schemaTypes: string[];
  ttfb: number;
  htmlKb: number;
  pagesRead: { url: string; title: string; words: number }[];
  bots: { name: string; owner: string; allowed: boolean; /** What the server answered when the visitor carried this name. Null: not tested. */ http: number | null }[];
};

/** The raw evidence behind the checks, shown as the technical record. */
export type Tech = {
  response: { label: string; value: string; note?: string }[];
  hops: string[];
  outline: { level: number; text: string }[];
  passages: { text: string; words: number; page: string; why: string[] }[];
  entity: { label: string; value: string; source: "schema" | "text" | "" }[];
  pages: { path: string; status: number; title: number; description: number; words: number; h1: number; schema: number; ttfb: number }[];
  broken: { path: string; status: number }[];
  linksTested: number;
};

export type AiReport = {
  verdict: string;
  machineView: string;
  missingFacts: string[];
  priorities: { title: string; why: string; how: string; effort: "Low" | "Medium" | "High" }[];
  questions: { question: string; covered: boolean; page: string }[];
  rewrites: { field: string; before: string; after: string; reason: string }[];
  plan: { window: string; actions: string[] }[];
  schema: string;
};

export type Report = {
  /** Set on the made-up report for example.com. */
  example?: true;
  /** Most of the detail was left out on the server. Checks without a title are the hidden ones. */
  locked?: true;
  tech: Tech;
  facts: Facts;
  checks: Check[];
  score: number;
  categories: { id: CategoryId; score: number }[];
};

export type AuditEvent =
  | { type: "step"; text: string }
  | { type: "found"; text: string; status: Status; category: CategoryId; evidence: string }
  | { type: "report"; report: Report }
  | { type: "ai-start" }
  | { type: "ai"; ai: AiReport }
  | { type: "ai-off"; reason: "not-configured" | "failed" }
  | { type: "error"; message: string }
  | { type: "done" };

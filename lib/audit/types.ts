export const CATEGORIES = [
  { id: "access", name: "Access", asks: "Can search and AI crawlers get in?" },
  { id: "indexing", name: "Indexing", asks: "Is it clear which page to rank?" },
  { id: "content", name: "Content", asks: "Is there enough to quote?" },
  { id: "structure", name: "Structure", asks: "Can a machine parse it?" },
  { id: "answers", name: "AI answers", asks: "Would an AI engine cite it?" },
  { id: "trust", name: "Trust", asks: "Is the business verifiable?" },
  { id: "speed", name: "Speed", asks: "Does it respond quickly?" },
] as const;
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
  bots: { name: string; owner: string; allowed: boolean }[];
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
  facts: Facts;
  checks: Check[];
  score: number;
  categories: { id: CategoryId; score: number }[];
};

export type AuditEvent =
  | { type: "step"; text: string }
  | { type: "found"; text: string; status: Status; category: CategoryId }
  | { type: "report"; report: Report }
  | { type: "ai-start" }
  | { type: "ai"; ai: AiReport }
  | { type: "ai-off"; reason: "not-configured" | "failed" }
  | { type: "error"; message: string }
  | { type: "done" };

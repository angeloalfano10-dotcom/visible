import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
const AI = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "Google-Extended", "Applebot-Extended"];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }, { userAgent: AI, allow: "/", disallow: "/api/" }], sitemap: `${site.url}/sitemap.xml` };
}

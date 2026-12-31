import type { MetadataRoute } from "next";
import { guides, sectors, services } from "@/lib/content";
import { site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/seo-cyprus", "/services", ...services.map((s) => `/services/${s.slug}`), "/industries", ...sectors.map((s) => `/industries/${s.slug}`), "/guides", ...guides.map((g) => `/guides/${g.slug}`), "/privacy"]
    .map((p) => ({ url: site.url + p, lastModified: site.updated }));
}

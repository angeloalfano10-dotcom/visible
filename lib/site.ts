/** Business details. Anything left empty is hidden everywhere: page, footer and structured data. */
export const site = {
  name: "Visible",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4310").replace(/\/$/, ""),
  tagline: "Search intelligence for brands that compete to win.",
  description: "Visible is a search agency in Limassol, Cyprus. It does SEO and generative engine optimisation (GEO), so companies rank in Google and get cited by AI engines.",
  city: "Limassol",
  country: "Cyprus",
  email: "angelo@visible.services",
  phone: "",
  street: "",
  postcode: "",
  /** LinkedIn, Google Business Profile, company registry. These feed sameAs. */
  profiles: [] as string[],
  updated: "2026-12-29",
};
export const PEW = "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/";

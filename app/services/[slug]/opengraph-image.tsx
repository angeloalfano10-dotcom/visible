import { bySlug, services as items } from "@/lib/content";
import { ogCard, ogSize } from "@/lib/og";
export const alt = "Visible, SEO and GEO agency in Limassol, Cyprus";
export const size = ogSize;
export const contentType = "image/png";
export const generateStaticParams = () => items.map(({ slug }) => ({ slug }));
export default async function Image({ params }: { params: Promise<{ slug: string }> }) { return ogCard(bySlug(items, (await params).slug)!.h1); }

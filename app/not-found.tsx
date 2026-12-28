import type { Metadata } from "next";
import { Btn, Glyph } from "@/components/ui";
import { PageHead } from "@/components/Inner";
export const metadata: Metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <><PageHead trail={[["Home", "/"], ["Not found", "/"]]} h1="This page is not visible." answer="The address may have changed, or it never existed." /><section className="sec dark pg" data-tone="dark" style={{ paddingTop: 0 }}><div className="wrap"><Glyph kind="noise" live /><p style={{ marginTop: 40 }}><Btn href="/">Go to the home page</Btn></p></div></section></>;
}

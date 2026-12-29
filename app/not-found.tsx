import type { Metadata } from "next";
import { Btn, Glyph } from "@/components/ui";
import { Inner, PageHead } from "@/components/Inner";
export const metadata: Metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <><Inner word="404" shot={1} time="night"><PageHead trail={[["Home", "/"], ["Not found", "/"]]} h1="This page is not visible." answer="The address may have changed, or it never existed." /><section className="sec pg"><div className="wrap"><Glyph kind="noise" live /><p style={{ marginTop: 40 }}><Btn href="/">Go to the home page</Btn></p></div></section></Inner></>;
}

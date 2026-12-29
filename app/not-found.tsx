import type { Metadata } from "next";
import { Btn } from "@/components/ui";
import { Inner, PageHead } from "@/components/Inner";
export const metadata: Metadata = { title: "Page not found", robots: { index: false } };
export default function NotFound() {
  return <><Inner><PageHead asks={["Where did this page go?"]} cta={false} trail={[["Home", "/"], ["Not found", "/"]]} h1="This page is not visible." answer="The address may have changed, or it never existed." /><section className="sec pg"><div className="wrap"><p><Btn href="/">Go to the home page</Btn></p></div></section></Inner></>;
}

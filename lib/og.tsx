import { ImageResponse } from "next/og";
import { BARS } from "./bars";
export const ogSize = { width: 1200, height: 630 };
/** Share card. Every page gets its own headline on the brand cover. */
export function ogCard(headline: string, foot = "Visible. SEO and GEO agency in Limassol, Cyprus") {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A0D10", color: "#F5F4F0" }}>
      <div style={{ width: 16, background: "#B85D32" }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 64px 56px", flex: 1 }}>
        <div style={{ display: "flex", gap: 13, height: 170 }}>{BARS.map((b) => <div key={b} style={{ width: b * 7.6, background: "#F5F4F0" }} />)}</div>
        <div style={{ display: "flex", flexDirection: "column" }}><div style={{ fontSize: headline.length > 44 ? 66 : 82, letterSpacing: "-0.04em", lineHeight: 1.04, maxWidth: 1000 }}>{headline}</div><div style={{ fontSize: 30, marginTop: 28, color: "#A3ABB0" }}>{foot}</div></div>
      </div>
    </div>, ogSize);
}

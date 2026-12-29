import type { ReactNode } from "react";
import { LeadForm } from "./LeadForm";

export function Contact({ children }: { children: ReactNode }) {
  return (
    <section className="sec dark con" id="contact" data-tone="dark">
      <div className="wrap two2"><div>{children}</div><LeadForm label="Get my plan and price" /></div>
    </section>
  );
}

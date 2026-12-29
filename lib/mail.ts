/** Sends one plain email to us through Resend. LEAD_EMAIL is only ever read here, so the address stays out of the code and the page. */
export const canMail = () => !!(process.env.RESEND_API_KEY && process.env.LEAD_EMAIL);
export async function mail({ subject, text, replyTo }: { subject: string; text: string; replyTo?: string }) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10_000),
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.LEAD_FROM || "Visible website <onboarding@resend.dev>", to: [process.env.LEAD_EMAIL], subject: subject.replace(/\s+/g, " ").slice(0, 180), text, ...(replyTo && { reply_to: replyTo }) }),
  });
  if (!r.ok) throw new Error(`Resend answered ${r.status}`);
}

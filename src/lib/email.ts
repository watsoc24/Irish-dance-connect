import "server-only";
import { env } from "@/lib/env";

/**
 * Application email, sent through Resend (the shared Sevenfold Resend
 * account). This is separate from Supabase Auth email: confirmations and
 * password resets go out through the project's custom SMTP, which is
 * also Resend, and never pass through here. This helper is only for
 * mail the app itself sends, today the school inquiry relay.
 *
 * Optional by design: until RESEND_API_KEY is set in this project's
 * environment, emailConfigured() is false and sends return false
 * without throwing, so callers treat storage as the record and email
 * as a notification on top of it. The Resend free plan allows 100
 * emails a day across the whole account, a ceiling this app shares
 * with Fit For Ministry, whose sends ride the same account.
 */
export function emailConfigured(): boolean {
  return Boolean(env.resendApiKey);
}

const FROM = "Irish Dance Connect <hello@irishdanceconnect.com>";

export type InquiryEmail = {
  to: string;
  schoolName: string;
  senderName: string;
  senderEmail: string;
  message: string;
  profileUrl: string;
};

/**
 * Relays one school inquiry to the school's public email address, with
 * the parent's address as reply-to so the school answers from its own
 * inbox as normal. Returns true only when Resend accepted the send.
 */
export async function sendInquiryEmail(inquiry: InquiryEmail): Promise<boolean> {
  const key = env.resendApiKey;
  if (!key) return false;
  const text = [
    `${inquiry.senderName} wrote to ${inquiry.schoolName} from its Irish Dance Connect profile:`,
    "",
    inquiry.message,
    "",
    `Reply to this email to answer ${inquiry.senderName} directly (${inquiry.senderEmail}).`,
    `Profile: ${inquiry.profileUrl}`,
  ].join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [inquiry.to],
        reply_to: inquiry.senderEmail,
        subject: `New inquiry for ${inquiry.schoolName} via Irish Dance Connect`,
        text,
      }),
    });
    if (!res.ok) console.error("inquiry email relay failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("inquiry email relay error", err instanceof Error ? err.name : "unknown");
    return false;
  }
}

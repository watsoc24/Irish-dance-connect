import "server-only";

// Server-only configuration. Nothing here is ever sent to the browser:
// none of these variables use the NEXT_PUBLIC_ prefix.
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const env = {
  get supabaseUrl() {
    return required("SUPABASE_URL");
  },
  get supabasePublishableKey() {
    return required("SUPABASE_PUBLISHABLE_KEY");
  },
  get supabaseSecretKey() {
    return required("SUPABASE_SECRET_KEY");
  },
  get stripeSecretKey() {
    return required("STRIPE_SECRET_KEY");
  },
  get stripeWebhookSecret() {
    return required("STRIPE_WEBHOOK_SECRET");
  },
  get siteUrl() {
    return required("SITE_URL").replace(/\/$/, "");
  },
  get stripeConfigured() {
    return Boolean(process.env.STRIPE_SECRET_KEY);
  },
  /**
   * The Stripe Price for the Premium subscription (a TEST price until
   * the owner flips live keys). Optional: Premium checkout stays in its
   * "coming soon" state until both the secret key and this price exist.
   */
  get stripePremiumPriceId() {
    return process.env.STRIPE_PREMIUM_PRICE_ID || null;
  },
  get premiumConfigured() {
    return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PREMIUM_PRICE_ID);
  },
  /**
   * Signing secret for the platform-account Stripe webhook endpoint
   * (subscription lifecycle events happen on the platform account, not
   * on connected accounts, so that endpoint has its own secret).
   * Optional: when unset, only the Connect endpoint secret is tried.
   */
  get stripePlatformWebhookSecret() {
    return process.env.STRIPE_PLATFORM_WEBHOOK_SECRET || null;
  },
  /**
   * Resend API key for application email (today, the school inquiry
   * relay in src/lib/email.ts). Optional: until it is set, inquiries
   * are stored and shown to the school on its manage page, but no
   * notification email is sent. Auth email does not use this key; it
   * rides the project's custom SMTP, which is also Resend.
   */
  get resendApiKey() {
    return process.env.RESEND_API_KEY || null;
  },
};

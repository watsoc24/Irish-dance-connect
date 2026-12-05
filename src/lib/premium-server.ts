import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isPremiumActive, type SubscriptionRow } from "@/lib/premium";

/**
 * The signed-in user's own subscription row (or null). RLS on
 * public.subscriptions limits reads to the owner's rows, so this is
 * safe to call with the user client. Writes never happen here: the
 * Stripe webhook and the checkout action write through the admin
 * client, so a user can never grant themselves Premium.
 */
export async function getOwnSubscription(userId: string): Promise<SubscriptionRow | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("user_id, stripe_customer_id, stripe_subscription_id, stripe_price_id, status, current_period_end, cancel_at_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as SubscriptionRow | null) ?? null;
}

export async function hasActivePremium(userId: string): Promise<boolean> {
  return isPremiumActive(await getOwnSubscription(userId));
}

import { NextResponse, type NextRequest } from "next/server";
import { getAccount } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { isPaidListingFeeSession } from "@/lib/listing-fee";

/**
 * Stripe sends sellers back here after the listing fee Checkout. The
 * listing is activated only when the retrieved session is a fully paid
 * listing fee session for this listing and this seller; activation goes
 * through the admin client (checkout bookkeeping) and only matches a
 * listing still in 'pending_payment' with the same session id recorded.
 * The webhook does the same update, so whichever lands second is a no-op.
 * Every outcome redirects to the listing page, which shows its state.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/marketplace/[id]/fee/return">) {
  const { id } = await params;
  const back = new URL(`/marketplace/${id}`, request.nextUrl.origin);
  const account = await getAccount();
  if (!account) return NextResponse.redirect(new URL(`/login?next=/marketplace/${id}`, request.nextUrl.origin));
  if (!env.stripeConfigured) return NextResponse.redirect(back);

  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (sessionId) {
    try {
      const session = await stripe().checkout.sessions.retrieve(sessionId);
      if (
        isPaidListingFeeSession(session) &&
        session.metadata?.listing_id === id &&
        session.metadata?.seller_id === account.id
      ) {
        const admin = createAdminClient();
        await admin
          .from("listings")
          .update({ status: "active", listing_fee_paid_at: new Date().toISOString() })
          .eq("id", id)
          .eq("status", "pending_payment")
          .eq("listing_fee_session_id", session.id);
      }
    } catch {
      // The webhook will catch up if the payment did go through.
    }
  }
  return NextResponse.redirect(back);
}

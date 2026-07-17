import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { getStripe, appUrl } from "@/lib/stripe";

type CheckoutBody = {
  promotion_code?: string;
};

export async function POST(request: Request) {
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!priceId) {
    return NextResponse.json(
      { error: "STRIPE_PRICE_ID non configuré" },
      { status: 500 },
    );
  }

  let promotionCode: string | undefined;
  try {
    const body = (await request.json()) as CheckoutBody;
    promotionCode = body.promotion_code?.trim() || undefined;
  } catch {
    promotionCode = undefined;
  }

  const supabase = await createRouteHandlerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();

  const stripe = getStripe();
  const base = appUrl();

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/settings?checkout=success`,
    cancel_url: `${base}/settings?checkout=cancel`,
    client_reference_id: user.id,
    customer: profile?.stripe_customer_id ?? undefined,
    customer_email: profile?.stripe_customer_id ? undefined : user.email ?? undefined,
    metadata: { user_id: user.id },
    allow_promotion_codes: true,
  };

  if (promotionCode) {
    const codes = await stripe.promotionCodes.list({
      code: promotionCode,
      active: true,
      limit: 1,
    });
    const match = codes.data[0];
    if (!match) {
      return NextResponse.json({ error: "Code d'offre invalide ou expiré" }, { status: 400 });
    }
    sessionParams.discounts = [{ promotion_code: match.id }];
    sessionParams.allow_promotion_codes = false;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);

  return NextResponse.json({ url: session.url });
}

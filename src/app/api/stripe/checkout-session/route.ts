import { NextResponse } from "next/server";
import { getShippingRates, normalizeCheckoutItems, toCents } from "@/lib/checkout";
import { siteConfig } from "@/config/site";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = normalizeCheckoutItems(body?.items);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const stripe = getStripe();
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "embedded_page",
      currency: "usd",
      adaptive_pricing: { enabled: false },
      line_items: items.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.variant ? `${item.name} — ${item.variant.name}: ${item.variant.value}` : item.name,
            images: item.image ? [`${origin}${item.image}`] : undefined,
            metadata: { product_id: item.productId, sku: item.sku },
          },
          unit_amount: toCents(item.price),
        },
        quantity: item.quantity,
      })),
      shipping_address_collection: { allowed_countries: ["US"] },
      billing_address_collection: "required",
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: true },
      shipping_options: getShippingRates(subtotal).map((rate) => ({
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: rate.name,
          fixed_amount: { amount: rate.amount, currency: "usd" },
          delivery_estimate: rate.name.includes("Standard")
            ? { minimum: { unit: "business_day", value: 3 }, maximum: { unit: "business_day", value: 5 } }
            : rate.name.includes("Expedited")
              ? { minimum: { unit: "business_day", value: 2 }, maximum: { unit: "business_day", value: 2 } }
              : { minimum: { unit: "business_day", value: 1 }, maximum: { unit: "business_day", value: 1 } },
        },
      })),
      return_url: `${origin}/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
      redirect_on_completion: "always",
      metadata: {
        source: "ironvault-storefront",
        product_ids: items.map((item) => item.productId).join(","),
      },
    });

    if (!session.client_secret) {
      throw new Error("Stripe did not return an embedded checkout client secret.");
    }

    return NextResponse.json({ clientSecret: session.client_secret });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start checkout.";
    const status = message.includes("configured") ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

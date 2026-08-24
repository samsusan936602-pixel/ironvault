import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { siteConfig } from "@/config/site";

export const runtime = "nodejs";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character] ?? character);
}

function formatMoney(amount: number | null, currency: string | null): string {
  if (amount === null || !currency) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);
}

async function sendOrderNotification(session: Stripe.Checkout.Session) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("Brevo is not configured on this server.");

  const stripe = getStripe();
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
  const shipping = session.collected_information?.shipping_details;
  const address = shipping?.address;
  const itemRows = lineItems.data.map((item) => (
    `<tr><td style="padding:6px 10px;border-bottom:1px solid #ddd">${escapeHtml(item.description ?? "Item")}</td><td style="padding:6px 10px;border-bottom:1px solid #ddd;text-align:center">${item.quantity ?? 0}</td><td style="padding:6px 10px;border-bottom:1px solid #ddd;text-align:right">${formatMoney(item.amount_total, session.currency)}</td></tr>`
  )).join("");
  const shippingAddress = address
    ? [shipping?.name, address.line1, address.line2, [address.city, address.state, address.postal_code].filter(Boolean).join(", "), address.country]
      .filter(Boolean)
      .map((part) => escapeHtml(part as string))
      .join("<br>")
    : "Collected by Stripe";

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.ORDER_NOTIFICATION_FROM_EMAIL ?? siteConfig.email, name: siteConfig.name },
      to: [{ email: process.env.ORDER_NOTIFICATION_EMAIL ?? siteConfig.email }],
      subject: `Paid order ${session.id}`,
      htmlContent: `<h2>Paid order received</h2><p><strong>Stripe session:</strong> ${escapeHtml(session.id)}<br><strong>Total:</strong> ${formatMoney(session.amount_total, session.currency)}<br><strong>Customer email:</strong> ${escapeHtml(session.customer_details?.email ?? "—")}</p><h3>Items</h3><table style="border-collapse:collapse;width:100%"><thead><tr><th style="text-align:left;padding:6px 10px">Item</th><th style="padding:6px 10px">Qty</th><th style="text-align:right;padding:6px 10px">Amount</th></tr></thead><tbody>${itemRows}</tbody></table><h3>Ship to</h3><p>${shippingAddress}</p>`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo rejected the order notification (${response.status}).`);
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook signature verification is not configured." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  try {
    const stripe = getStripe();
    const currentSession = await stripe.checkout.sessions.retrieve(session.id);
    if (currentSession.metadata?.order_notification_sent === "true") {
      return NextResponse.json({ received: true });
    }

    await sendOrderNotification(currentSession);
    await stripe.checkout.sessions.update(session.id, {
      metadata: { ...(currentSession.metadata ?? {}), order_notification_sent: "true" },
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Unable to process paid order webhook", error);
    return NextResponse.json({ error: "Unable to process order notification." }, { status: 500 });
  }
}

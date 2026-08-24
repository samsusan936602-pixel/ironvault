import "server-only";
import Stripe from "stripe";

let stripe: Stripe | undefined;

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Stripe is not configured on this server.");
  }

  stripe ??= new Stripe(secretKey, {
    maxNetworkRetries: 2,
    appInfo: { name: "IronVault storefront" },
  });

  return stripe;
}

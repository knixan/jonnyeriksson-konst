import Stripe from "stripe";

// apiVersion pinnas explicit till SDK:ns egen version (Stripe.API_VERSION) —
// annars styrs svarsformatet av kontots standardversion i Stripe Dashboard,
// som kan ändras (t.ex. för en annan integration) utan att koden ändras och
// tyst göra sönder webhook-hanteringen.
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: Stripe.API_VERSION,
    })
  : null;

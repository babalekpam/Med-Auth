import Stripe from "stripe";
import { storage } from "./storage";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is required");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLAN_PRICES: Record<string, { monthly: number; name: string }> = {
  starter:      { monthly: 29700, name: "MedAuth Starter" },
  professional: { monthly: 49700, name: "MedAuth Professional" },
  enterprise:   { monthly: 99700, name: "MedAuth Enterprise" },
};

export async function createCheckoutSession(
  practiceId: string,
  plan: string,
  userEmail: string,
  successUrl: string,
  cancelUrl: string,
): Promise<string> {
  const planInfo = PLAN_PRICES[plan];
  if (!planInfo) throw new Error("Invalid plan");

  const practice = await storage.getPractice(practiceId);
  if (!practice) throw new Error("Practice not found");

  let customerId = practice.stripeCustomerId || undefined;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: userEmail,
      metadata: { practiceId, practiceName: practice.name },
    });
    customerId = customer.id;
    await storage.updatePracticeStripe(practiceId, customerId, practice.stripeSubscriptionId || "");
  }

  if (practice.stripeSubscriptionId) {
    try {
      const sub = await stripe.subscriptions.retrieve(practice.stripeSubscriptionId);
      if (sub.status === "active" || sub.status === "trialing") {
        const subItem = sub.items.data[0];
        if (subItem) {
          const price = await stripe.prices.create({
            currency: "usd",
            unit_amount: planInfo.monthly,
            recurring: { interval: "month" },
            product_data: { name: planInfo.name },
          });
          await stripe.subscriptions.update(practice.stripeSubscriptionId, {
            items: [{ id: subItem.id, price: price.id }],
            metadata: { plan, practiceId },
          });
          await storage.updatePracticePlan(practiceId, plan);
          return "upgraded";
        }
      }
    } catch {}
  }

  const price = await stripe.prices.create({
    currency: "usd",
    unit_amount: planInfo.monthly,
    recurring: { interval: "month" },
    product_data: { name: planInfo.name },
  });

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: price.id, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { plan, practiceId },
    subscription_data: { metadata: { plan, practiceId } },
  });

  if (!session.url) throw new Error("Failed to create Stripe checkout session");
  return session.url;
}

export async function createPortalSession(practiceId: string, returnUrl: string): Promise<string> {
  const practice = await storage.getPractice(practiceId);
  if (!practice?.stripeCustomerId) throw new Error("No Stripe customer found. Please subscribe to a plan first.");

  const session = await stripe.billingPortal.sessions.create({
    customer: practice.stripeCustomerId,
    return_url: returnUrl,
  });
  return session.url;
}

export async function cancelSubscription(practiceId: string): Promise<void> {
  const practice = await storage.getPractice(practiceId);
  if (!practice) throw new Error("Practice not found");

  if (practice.stripeSubscriptionId) {
    try {
      await stripe.subscriptions.cancel(practice.stripeSubscriptionId);
    } catch {}
  }

  await storage.updatePracticePlan(practiceId, "trial");
  await storage.updatePracticeStripe(practiceId, practice.stripeCustomerId || "", "");
}

const STRIPE_PLAN_MAP: Record<number, string> = {
  29700: "starter",
  49700: "professional",
  99700: "enterprise",
};

export async function handleWebhook(body: Buffer, signature: string, webhookSecret: string): Promise<void> {
  const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const practiceId = session.metadata?.practiceId;
      const plan = session.metadata?.plan;
      if (practiceId && plan && session.subscription) {
        await storage.updatePracticePlan(practiceId, plan);
        await storage.updatePracticeStripe(practiceId, session.customer as string, session.subscription as string);
      }
      break;
    }
    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      let practiceId = subscription.metadata?.practiceId;
      if (!practiceId) {
        const practice = await storage.getPracticeByStripeCustomerId(subscription.customer as string);
        practiceId = practice?.id;
      }
      if (practiceId) {
        const amount = subscription.items.data[0]?.price?.unit_amount;
        const plan = amount ? STRIPE_PLAN_MAP[amount] : subscription.metadata?.plan;
        if (plan) {
          await storage.updatePracticePlan(practiceId, plan);
          await storage.updatePracticeStripe(practiceId, subscription.customer as string, subscription.id);
        }
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      const practice = await storage.getPracticeByStripeCustomerId(customerId);
      if (practice) {
        await storage.updatePracticePlan(practice.id, "trial");
        await storage.updatePracticeStripe(practice.id, customerId, "");
      }
      break;
    }
  }
}

'use server';

import { Stripe } from 'stripe';

export default async function CreateStripePaymentIntentAction({
  amount,
  currency,
}: {
  amount: number;
  currency: 'usd';
}) {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    console.log(process.env.STRIPE_SECRET_KEY);

    const intent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
    });
    return { success: true, clientSecret: intent.client_secret };
  } catch (error) {
    console.log(error);
    return { success: false, error: 'Internal Server Error!' };
  }
}

'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CheckoutForm from './CheckoutForm';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);
export default function CheckoutPage({
  amountUSD,
  courseId,
  courseName,
}: {
  amountUSD: number;
  courseId: string;
  courseName: string;
}) {
  const router = useRouter();

  const handlePaymentSuccess = () => {
    // Redirect to dashboard or courses page after successful payment
    router.push('/dashboard/my-courses');
  };

  return (
    <div className='space-y-4'>
      <Elements
        stripe={stripePromise}
        options={{
          amount: Math.round(amountUSD * 100),
          currency: 'usd',
          mode: 'payment',
        }}
      >
        <CheckoutForm
          amountUSD={amountUSD}
          currency='usd'
          courseId={courseId}
          onPaymentSuccess={handlePaymentSuccess}
        />
      </Elements>
    </div>
  );
}

import { loadStripe, Stripe as ClientStripe } from '@stripe/stripe-js';
import Stripe from 'stripe';

// Backend Stripe client
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-01-27.accredited-grade' as any, // use newest or standard API version
  typescript: true,
});

// Client Stripe loader helper
let stripePromise: Promise<ClientStripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');
  }
  return stripePromise;
};

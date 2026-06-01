'use strict';
'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, ShoppingBag, ArrowRight, MapPin, Mail, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SuccessPageProps {
  searchParams: Promise<{ order_id?: string }>;
}

export default function OrderSuccessPage({ searchParams }: SuccessPageProps) {
  const resolvedSearchParams = use(searchParams);
  const orderId = resolvedSearchParams.order_id;

  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fire elegant champagne/gold colored confetti
    const colors = ['#D4AF37', '#AA7C11', '#E8D5D0', '#FCFBF7'];
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: colors
    });

    async function loadOrderReceipt() {
      if (!orderId) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/orders?orderId=${orderId}`);
        if (!res.ok) throw new Error('Order not found');
        const data = await res.json();

        setOrder({
          id: data._id || data.id,
          created_at: data.createdAt || data.created_at,
          subtotal: data.subtotal,
          discount_amount: data.discountAmount || 0,
          tax_amount: data.taxAmount || 0,
          total: data.total,
          addresses: data.shippingAddress ? {
            line1: data.shippingAddress.line1,
            city: data.shippingAddress.city,
            state: data.shippingAddress.state,
            postal_code: data.shippingAddress.postalCode
          } : null
        });

        const mappedItems = (data.items || []).map((item: any) => ({
          id: item._id || item.id,
          quantity: item.quantity,
          price_at_purchase: item.price,
          products: {
            name: item.name
          }
        }));
        setItems(mappedItems);
      } catch (err) {
        console.error('Error fetching order receipt:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadOrderReceipt();
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] text-charcoal/50 font-inter text-xs tracking-widest uppercase">
        <span>Compiling Order Receipt...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-10 text-center">
      {/* Visual Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cream border border-gold/40 text-gold-dark mb-2">
          <CheckCircle2 size={36} strokeWidth={1.2} />
        </div>
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Payment Authorized
        </span>
        <h1 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
          Thank you for your order!
        </h1>
        <p className="font-cormorant text-lg text-charcoal/70 max-w-lg mx-auto">
          We have received your request and are packing your ES Naturals organic formulas. A confirmation receipt has been sent to your email.
        </p>
      </div>

      {/* Receipt summary card */}
      {order && (
        <div className="bg-cream border border-beige/40 rounded-sm p-6 text-left space-y-6 shadow-xs max-w-xl mx-auto">
          <div className="flex justify-between items-center border-b border-beige/35 pb-4 font-inter text-xs text-charcoal/60">
            <span>Order Reference: <strong className="text-charcoal">#{order.id.slice(0, 8).toUpperCase()}</strong></span>
            <span>Date: {new Date(order.created_at).toLocaleDateString()}</span>
          </div>

          {/* Items */}
          <div className="space-y-3 border-b border-beige/35 pb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center font-inter text-xs">
                <span className="text-charcoal/70">
                  {item.products?.name} <strong className="text-charcoal">x{item.quantity}</strong>
                </span>
                <span className="font-semibold text-charcoal/80">${(item.price_at_purchase * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Address and Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-inter">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold block">Shipping Destination</span>
              {order.addresses ? (
                <p className="text-charcoal/70 leading-relaxed">
                  {order.addresses.line1}<br />
                  {order.addresses.city}, {order.addresses.state} {order.addresses.postal_code}
                </p>
              ) : (
                <p className="text-charcoal/40">Default Delivery</p>
              )}
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold block">Summary Breakdown</span>
              <div className="space-y-1 text-charcoal/70">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Discount:</span>
                    <span>-${order.discount_amount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax (7.5%):</span>
                  <span>${order.tax_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-charcoal border-t border-beige/25 pt-1.5 mt-1">
                  <span>Total paid:</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation CTA */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 max-w-md mx-auto">
        <Link
          href="/shop"
          className="bg-gold text-white font-inter text-xs tracking-widest uppercase py-4 px-6 rounded-sm w-full hover:bg-gold-dark transition-colors flex items-center justify-center space-x-2"
        >
          <ShoppingBag size={12} />
          <span>Continue Shopping</span>
        </Link>
        <Link
          href="/account"
          className="border border-beige text-charcoal font-inter text-xs tracking-widest uppercase py-4 px-6 rounded-sm w-full hover:border-charcoal transition-all flex items-center justify-center space-x-2"
        >
          <span>View Account Orders</span>
          <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

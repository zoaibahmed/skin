'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CreditCard, ShieldCheck, ShoppingBag, Truck, Lock } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, activeCoupon, clearCart, user } = useSkincareStore();

  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const subtotal = cart.reduce((acc, item) => {
    const price = item.salePrice ? item.salePrice : item.price;
    return acc + price * item.quantity;
  }, 0);

  const shippingThreshold = 75.00;
  const shippingCost = subtotal >= shippingThreshold || subtotal === 0 ? 0.00 : 5.00;

  let discount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'percentage') {
      discount = subtotal * (activeCoupon.discountValue / 100);
    } else {
      discount = activeCoupon.discountValue;
    }
  }

  const tax = (subtotal - discount) * 0.075;
  const total = subtotal - discount + tax + shippingCost;

  // Protect page - redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      router.push('/shop');
    }
  }, [cart, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity
          })),
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          couponCode: activeCoupon?.code || null,
          userId: user?.id || null
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Checkout failed');
      }

      const data = await res.json();

      // Clear local cart
      clearCart();

      // Redirect to the provided url (Stripe session or local success redirect)
      if (data.url) {
        router.push(data.url);
      } else {
        router.push('/shop');
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setErrorMsg(err.message || 'An error occurred during payment processing. Please check details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-12">
      {/* Title */}
      <div className="border-b border-beige/40 pb-6 flex items-center justify-between">
        <h1 className="font-playfair text-3xl text-charcoal font-light flex items-center">
          <Lock size={20} className="mr-2.5 text-gold-dark stroke-[1.5]" />
          Secure Checkout
        </h1>
        <Link href="/cart" className="font-inter text-2xs text-charcoal/50 hover:text-charcoal uppercase tracking-widest">
          Return to bag
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Shipping & Payment Forms */}
        <div className="lg:col-span-7 space-y-8">
          {/* Shipping Address */}
          <div className="space-y-4">
            <h2 className="font-playfair text-lg text-charcoal flex items-center border-b border-beige/35 pb-2">
              <Truck size={18} className="mr-2 text-gold-dark stroke-[1.5]" />
              Shipping Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Phone</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Street Address</label>
                <input
                  type="text"
                  name="address"
                  required
                  placeholder="Street and house number"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">State</label>
                  <input
                    type="text"
                    name="state"
                    required
                    placeholder="FL"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-center"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Zip Code</label>
                  <input
                    type="text"
                    name="zip"
                    required
                    value={formData.zip}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-center"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Card Details */}
          <div className="space-y-4">
            <h2 className="font-playfair text-lg text-charcoal flex items-center border-b border-beige/35 pb-2">
              <CreditCard size={18} className="mr-2 text-gold-dark stroke-[1.5]" />
              Payment Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-cream/40 p-6 border border-beige/40 rounded-sm">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Name on Card</label>
                <input
                  type="text"
                  name="cardName"
                  required
                  placeholder="Katrina Skincare"
                  value={formData.cardName}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Card Number</label>
                <input
                  type="text"
                  name="cardNumber"
                  required
                  placeholder="4242 4242 4242 4242 (Stripe Test)"
                  value={formData.cardNumber}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Expiry Date</label>
                <input
                  type="text"
                  name="cardExpiry"
                  required
                  placeholder="MM/YY"
                  value={formData.cardExpiry}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-center"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">CVC Code</label>
                <input
                  type="password"
                  name="cardCvc"
                  required
                  placeholder="•••"
                  maxLength={3}
                  value={formData.cardCvc}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-center"
                />
              </div>
            </div>
            {errorMsg && <p className="font-inter text-xs text-rose-600 font-medium">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-4.5 rounded-sm hover:bg-gold-dark transition-all duration-300 shadow-md flex items-center justify-center space-x-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                <span>Processing Order...</span>
              </>
            ) : (
              <>
                <Lock size={12} />
                <span>Authorize Payment (${total.toFixed(2)})</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-5 bg-cream border border-beige/40 p-6 rounded-sm space-y-6 lg:sticky lg:top-32">
          <h2 className="font-playfair text-lg text-charcoal flex items-center">
            <ShoppingBag size={18} className="mr-2 text-gold-dark stroke-[1.5]" />
            Order Details ({cart.reduce((a, b) => a + b.quantity, 0)})
          </h2>

          <div className="divide-y divide-beige/25 max-h-[300px] overflow-y-auto pr-2 space-y-4">
            {cart.map((item) => {
              const price = item.salePrice ? item.salePrice : item.price;
              return (
                <div key={item.id} className="flex justify-between items-center py-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-14 bg-white border border-beige/30 rounded-xs overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="font-playfair text-xs text-charcoal font-medium leading-snug line-clamp-1 max-w-[150px]">
                        {item.name}
                      </h3>
                      <p className="font-inter text-3xs text-charcoal/50">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-inter text-xs font-semibold text-charcoal/80">${(price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-beige/35 pt-4 space-y-2 font-inter text-xs">
            <div className="flex justify-between text-charcoal/60">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {activeCoupon && (
              <div className="flex justify-between text-emerald-800">
                <span>Discount ({activeCoupon.code})</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-charcoal/60">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-charcoal/60">
              <span>Sales Tax (7.5%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center font-bold text-sm border-t border-beige/35 pt-3 text-charcoal">
              <span>Grand Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-beige/35 pt-4 flex items-center justify-center space-x-2 text-charcoal/50 font-inter text-3xs tracking-wider uppercase">
            <ShieldCheck size={14} className="text-gold" />
            <span>Encrypted SSL 256-bit Authorization</span>
          </div>
        </div>
      </form>
    </div>
  );
}

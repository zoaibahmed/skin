'use strict';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, Tag, ShoppingBag, ArrowRight } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cart, updateCartQuantity, removeFromCart, activeCoupon, setActiveCoupon, clearCoupon, toggleWishlist } = useSkincareStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(false);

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

  const taxRate = 0.075; // 7.5% Pensacola, FL tax
  const tax = (subtotal - discount) * taxRate;
  const total = subtotal - discount + tax + shippingCost;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess(false);

    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    // Supported mock coupons
    if (code === 'WELCOME10') {
      setActiveCoupon({
        code: 'WELCOME10',
        discountType: 'percentage',
        discountValue: 10,
        minPurchaseAmount: 0,
      });
      setCouponSuccess(true);
      setCouponCode('');
    } else if (code === 'GLOW15') {
      if (subtotal < 50) {
        setCouponError('GLOW15 requires a minimum purchase of $50.');
        return;
      }
      setActiveCoupon({
        code: 'GLOW15',
        discountType: 'percentage',
        discountValue: 15,
        minPurchaseAmount: 50,
      });
      setCouponSuccess(true);
      setCouponCode('');
    } else if (code === 'KATRINA5') {
      setActiveCoupon({
        code: 'KATRINA5',
        discountType: 'fixed',
        discountValue: 5.00,
        minPurchaseAmount: 0,
      });
      setCouponSuccess(true);
      setCouponCode('');
    } else {
      setCouponError('Invalid coupon code.');
    }
  };

  const handleSaveForLater = (item: any) => {
    toggleWishlist({
      id: item.id,
      name: item.name,
      slug: item.slug,
      price: item.price,
      imageUrl: item.imageUrl,
    });
    removeFromCart(item.id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-charcoal/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        {/* Drawer panel */}
        <div className="w-screen max-w-md bg-ivory flex flex-col shadow-2xl border-l border-beige/40">
          {/* Header */}
          <div className="px-6 py-5 border-b border-beige/40 flex justify-between items-center bg-cream">
            <h2 className="font-playfair text-xl tracking-wider text-charcoal flex items-center">
              <ShoppingBag size={20} className="mr-2 stroke-[1.5]" />
              Your Cart ({cart.reduce((a, b) => a + b.quantity, 0)})
            </h2>
            <button
              onClick={onClose}
              className="text-charcoal/70 hover:text-charcoal focus:outline-none p-1.5 hover:bg-beige/20 rounded-full"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center space-y-4">
                <ShoppingBag size={48} className="text-beige stroke-[1]" />
                <p className="font-cormorant text-2xl text-charcoal/80">Your shopping bag is empty</p>
                <p className="font-inter text-xs text-charcoal/50 max-w-xs leading-relaxed">
                  Discover Katrina''s signature facial therapies and ES Naturals organic skincare collection.
                </p>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="bg-gold text-white font-inter text-xs tracking-widest uppercase px-6 py-3.5 hover:bg-gold-dark transition-all rounded-sm"
                >
                  Shop ES Naturals
                </Link>
              </div>
            ) : (
              <>
                {/* Free Shipping Progress */}
                <div className="bg-cream p-4 border border-beige/50 rounded-sm">
                  {subtotal >= shippingThreshold ? (
                    <p className="font-inter text-xs text-emerald-700 font-medium">
                      ★ You qualify for free shipping!
                    </p>
                  ) : (
                    <p className="font-inter text-xs text-charcoal/70">
                      Spend another{' '}
                      <span className="font-semibold">${(shippingThreshold - subtotal).toFixed(2)}</span> to
                      get <span className="font-medium">Free Shipping</span>!
                    </p>
                  )}
                  <div className="w-full bg-beige/30 h-1 mt-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gold h-full transition-all duration-500"
                      style={{ width: `${Math.min((subtotal / shippingThreshold) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-4">
                  {cart.map((item) => {
                    const price = item.salePrice ? item.salePrice : item.price;
                    return (
                      <div key={item.id} className="flex space-x-4 border-b border-beige/20 pb-4">
                        <div className="w-20 h-24 bg-cream border border-beige/30 rounded-xs overflow-hidden flex-shrink-0 relative">
                          {/* Fallback image style */}
                          <div className="w-full h-full bg-beige/10 flex items-center justify-center font-cormorant text-charcoal/20">
                            Photo
                          </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between text-base">
                              <h3 className="font-playfair text-sm text-charcoal leading-snug">
                                <Link href={`/shop/${item.slug}`} onClick={onClose}>
                                  {item.name}
                                </Link>
                              </h3>
                              <p className="font-inter text-sm text-charcoal font-medium ml-2">
                                ${price.toFixed(2)}
                              </p>
                            </div>
                            {item.collection && (
                              <p className="font-cormorant text-xs text-gold-dark mt-0.5">
                                {item.collection}
                              </p>
                            )}
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <div className="flex items-center border border-beige rounded-sm bg-white overflow-hidden">
                              <button
                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                className="p-1 hover:bg-beige/10 text-charcoal/60"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="px-2.5 font-inter text-xs font-medium">{item.quantity}</span>
                              <button
                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                className="p-1 hover:bg-beige/10 text-charcoal/60"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <div className="flex space-x-4">
                              <button
                                onClick={() => handleSaveForLater(item)}
                                className="font-inter text-2xs text-charcoal/50 hover:text-charcoal transition-colors"
                              >
                                Save for later
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="text-charcoal/40 hover:text-rose-600 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Footer Calculations */}
          {cart.length > 0 && (
            <div className="border-t border-beige/40 bg-cream p-6 space-y-4">
              {/* Coupon input */}
              <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-charcoal/40">
                    <Tag size={14} />
                  </span>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder={activeCoupon ? `Code applied: ${activeCoupon.code}` : "Coupon Code (e.g. WELCOME10)"}
                    disabled={!!activeCoupon}
                    className="w-full pl-9 pr-3 py-2 border border-beige/65 rounded-sm font-inter text-xs focus:outline-none focus:border-gold bg-white disabled:bg-beige/10 disabled:text-charcoal/50"
                  />
                </div>
                {activeCoupon ? (
                  <button
                    type="button"
                    onClick={clearCoupon}
                    className="border border-rose text-rose font-inter text-2xs tracking-widest uppercase px-4 rounded-sm hover:bg-rose hover:text-white transition-colors"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="bg-gold text-white font-inter text-2xs tracking-widest uppercase px-4 rounded-sm hover:bg-gold-dark transition-colors"
                  >
                    Apply
                  </button>
                )}
              </form>
              {couponError && <p className="font-inter text-2xs text-rose-600 mt-1">{couponError}</p>}
              {couponSuccess && <p className="font-inter text-2xs text-emerald-700 mt-1">✓ Coupon code applied successfully!</p>}

              {/* Order pricing summary */}
              <div className="space-y-2 border-b border-beige/30 pb-3 font-inter text-xs">
                <div className="flex justify-between text-charcoal/70">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {activeCoupon && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({activeCoupon.code})</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/70">
                  <span>Shipping Estimate</span>
                  <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-charcoal/70">
                  <span>Tax (7.5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-1">
                <span className="font-playfair text-base text-charcoal">Total Amount</span>
                <span className="font-inter text-lg text-charcoal font-semibold">
                  ${total.toFixed(2)}
                </span>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col space-y-3">
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm flex items-center justify-center space-x-2 hover:bg-gold-dark transition-all duration-300"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={14} />
                </Link>
                <button
                  onClick={onClose}
                  className="w-full text-center font-inter text-2xs tracking-widest uppercase text-charcoal/50 hover:text-charcoal transition-colors py-1 cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

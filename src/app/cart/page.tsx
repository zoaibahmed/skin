'use strict';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Trash2, Heart, Tag, Minus, Plus } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';

export default function CartPage() {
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

  const taxRate = 0.075;
  const tax = (subtotal - discount) * taxRate;
  const total = subtotal - discount + tax + shippingCost;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess(false);

    const code = couponCode.trim().toUpperCase();
    if (!code) return;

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

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-12">
      {/* Title */}
      <div className="border-b border-beige/40 pb-6">
        <h1 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">Shopping Bag</h1>
      </div>

      {cart.length === 0 ? (
        <div className="py-20 flex flex-col justify-center items-center text-center space-y-6 bg-cream border border-beige/40 rounded-sm">
          <ShoppingBag size={64} className="text-beige stroke-[1]" />
          <h2 className="font-playfair text-2xl text-charcoal/80">Your bag is empty</h2>
          <p className="font-inter text-xs text-charcoal/50 max-w-sm leading-relaxed">
            Fill your bag with ES Naturals botanical formulas or book a signature clinical skin facial at Katrina''s Pensacola sanctuary.
          </p>
          <div className="flex gap-4">
            <Link
              href="/shop"
              className="bg-gold text-white font-inter text-xs tracking-widest uppercase px-6 py-4 hover:bg-gold-dark transition-all rounded-sm shadow-xs"
            >
              Shop Collection
            </Link>
            <Link
              href="/booking"
              className="border border-beige hover:border-charcoal bg-white/50 text-charcoal font-inter text-xs tracking-widest uppercase px-6 py-4 rounded-sm transition-all"
            >
              Book Treatment
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Items Table */}
          <div className="lg:col-span-8 space-y-6">
            <div className="border border-beige/40 rounded-sm overflow-hidden bg-white shadow-xs">
              <div className="hidden sm:grid grid-cols-12 gap-4 bg-cream p-4 font-inter text-[10px] tracking-widest uppercase text-charcoal/60 font-semibold border-b border-beige/40">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Price</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              <div className="divide-y divide-beige/25">
                {cart.map((item) => {
                  const itemPrice = item.salePrice ? item.salePrice : item.price;
                  return (
                    <div key={item.id} className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      {/* Product details */}
                      <div className="col-span-12 sm:col-span-6 flex space-x-4">
                        <div className="w-16 h-20 bg-cream rounded-xs overflow-hidden flex-shrink-0 border border-beige/20 relative">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-playfair text-sm text-charcoal hover:text-gold transition-colors">
                            <Link href={`/shop/${item.slug}`}>{item.name}</Link>
                          </h3>
                          {item.collection && <p className="font-cormorant text-2xs text-gold-dark">{item.collection}</p>}
                          <div className="flex space-x-4 pt-1">
                            <button
                              onClick={() => handleSaveForLater(item)}
                              className="font-inter text-3xs text-charcoal/40 hover:text-gold-dark transition-colors uppercase tracking-widest"
                            >
                              Save for later
                            </button>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="font-inter text-3xs text-charcoal/40 hover:text-rose-600 transition-colors uppercase tracking-widest"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Quantity */}
                      <div className="col-span-6 sm:col-span-2 flex justify-center">
                        <div className="flex items-center border border-beige rounded-sm bg-white overflow-hidden max-w-[100px]">
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-beige/10 text-charcoal/50"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-2 font-inter text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 hover:bg-beige/10 text-charcoal/50"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="col-span-3 sm:col-span-2 text-left sm:text-right font-inter text-xs text-charcoal/65">
                        <span className="sm:hidden font-medium mr-1 text-charcoal/40">Price:</span>
                        ${itemPrice.toFixed(2)}
                      </div>

                      {/* Total */}
                      <div className="col-span-3 sm:col-span-2 text-right font-inter text-xs text-charcoal font-semibold">
                        <span className="sm:hidden font-medium mr-1 text-charcoal/40">Total:</span>
                        ${(itemPrice * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pricing Summary Card */}
          <div className="lg:col-span-4 bg-cream border border-beige/40 p-6 rounded-sm space-y-6">
            <h2 className="font-playfair text-lg text-charcoal">Order Summary</h2>

            {/* Free Shipping meter */}
            <div className="bg-white/60 p-4 border border-beige/30 rounded-xs">
              {subtotal >= shippingThreshold ? (
                <p className="font-inter text-2xs text-emerald-800 font-semibold">
                  ★ Order qualifies for Free Shipping!
                </p>
              ) : (
                <p className="font-inter text-2xs text-charcoal/60">
                  Add <span className="font-bold">${(shippingThreshold - subtotal).toFixed(2)}</span> more to qualify for Free Shipping.
                </p>
              )}
            </div>

            {/* Coupons */}
            <form onSubmit={handleApplyCoupon} className="flex space-x-2">
              <div className="relative flex-grow">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-charcoal/40">
                  <Tag size={12} />
                </span>
                <input
                  type="text"
                  placeholder={activeCoupon ? `Applied: ${activeCoupon.code}` : "Coupon Code"}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={!!activeCoupon}
                  className="w-full pl-8 pr-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold disabled:bg-beige/10"
                />
              </div>
              {activeCoupon ? (
                <button
                  type="button"
                  onClick={clearCoupon}
                  className="border border-rose text-rose font-inter text-2xs tracking-widest uppercase px-3 rounded-sm hover:bg-rose hover:text-white transition-colors"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className="bg-gold text-white font-inter text-2xs tracking-widest uppercase px-3 rounded-sm hover:bg-gold-dark transition-colors"
                >
                  Apply
                </button>
              )}
            </form>
            {couponError && <p className="font-inter text-[10px] text-rose-600">{couponError}</p>}
            {couponSuccess && <p className="font-inter text-[10px] text-emerald-800 font-medium">✓ Coupon code applied successfully!</p>}

            <div className="space-y-3 font-inter text-xs border-b border-beige/35 pb-4">
              <div className="flex justify-between text-charcoal/70">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {activeCoupon && (
                <div className="flex justify-between text-emerald-800 font-medium">
                  <span>Discount ({activeCoupon.code})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-charcoal/70">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-charcoal/70">
                <span>Sales Tax (7.5%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-1">
              <span className="font-playfair text-base text-charcoal">Total Amount</span>
              <span className="font-inter text-lg text-charcoal font-bold">${total.toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm flex items-center justify-center space-x-2 hover:bg-gold-dark transition-all duration-300 shadow-md"
            >
              <span>Checkout Order</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

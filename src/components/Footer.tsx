'use strict';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
// Removed Supabase import

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Subscription failed');
      }

      setStatus('success');
      setMessage(data.message || 'Thank you for subscribing to Epiphany Skincare!');
      setEmail('');
    } catch (err: any) {
      console.error('Newsletter error:', err);
      setStatus('error');
      setMessage(err.message || 'An error occurred. Please try again.');
    }
  };

  return (
    <footer className="bg-cream border-t border-beige/40 text-charcoal">
      {/* Newsletter Block */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 border-b border-beige/30 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-2">
          <h3 className="font-playfair text-2xl tracking-wide uppercase">Join the Epiphany Club</h3>
          <p className="font-cormorant text-base text-charcoal/70">
            Subscribe for luxury skincare advice, product releases, and exclusive service specials from Katrina.
          </p>
        </div>
        <div className="lg:col-span-7">
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="flex-1 px-4 py-3.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="bg-gold text-white font-inter text-xs tracking-widest uppercase px-8 py-3.5 hover:bg-gold-dark transition-all rounded-sm flex items-center justify-center space-x-2"
            >
              <span>Subscribe</span>
              <ArrowRight size={14} />
            </button>
          </form>
          {message && (
            <p
              className={`font-inter text-2xs mt-3 ${
                status === 'error' ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
        {/* Brand Column */}
        <div className="lg:col-span-4 space-y-6">
          <Link href="/" className="flex flex-col">
            <span className="font-playfair text-2xl tracking-[0.2em] uppercase">Epiphany</span>
            <span className="font-cormorant text-xs tracking-[0.4em] uppercase text-charcoal/70 -mt-1">
              Skincare
            </span>
          </Link>
          <p className="font-inter text-xs text-charcoal/60 leading-relaxed max-w-xs">
            Indulge in high-end, custom facial and anti-aging therapies designed by Katrina, licensed esthetician. Featuring the ES Naturals organic skincare collection.
          </p>
          <div className="flex space-x-4">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-charcoal/70 hover:text-gold transition-colors" title="Instagram">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-charcoal/70 hover:text-gold transition-colors" title="Facebook">
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Services Links */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-playfair text-xs tracking-[0.2em] uppercase font-bold text-gold-dark">Services</h4>
          <ul className="space-y-2.5 font-inter text-xs text-charcoal/70">
            <li><Link href="/services#facials" className="hover:text-charcoal transition-colors">Facials</Link></li>
            <li><Link href="/services#anti-aging" className="hover:text-charcoal transition-colors">Anti-Aging</Link></li>
            <li><Link href="/services#acne" className="hover:text-charcoal transition-colors">Acne Treatments</Link></li>
            <li><Link href="/services#customized" className="hover:text-charcoal transition-colors">Customized</Link></li>
            <li><Link href="/services#consultations" className="hover:text-charcoal transition-colors">Consultations</Link></li>
          </ul>
        </div>

        {/* Shop Links */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-playfair text-xs tracking-[0.2em] uppercase font-bold text-gold-dark">Shop Collection</h4>
          <ul className="space-y-2.5 font-inter text-xs text-charcoal/70">
            <li><Link href="/shop?category=cleansers" className="hover:text-charcoal transition-colors">Cleansers</Link></li>
            <li><Link href="/shop?category=serums" className="hover:text-charcoal transition-colors">Serums</Link></li>
            <li><Link href="/shop?category=moisturizers" className="hover:text-charcoal transition-colors">Moisturizers</Link></li>
            <li><Link href="/shop?category=masks" className="hover:text-charcoal transition-colors">Masks</Link></li>
            <li><Link href="/shop?category=es-naturals-collection" className="hover:text-charcoal transition-colors font-medium">ES Naturals</Link></li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="lg:col-span-4 space-y-4">
          <h4 className="font-playfair text-xs tracking-[0.2em] uppercase font-bold text-gold-dark">Our Sanctuary</h4>
          <ul className="space-y-3 font-inter text-xs text-charcoal/70">
            <li className="flex items-start space-x-3">
              <MapPin size={16} className="text-gold flex-shrink-0 mt-0.5" />
              <span>
                24 N Tarragona St<br />
                Pensacola, Florida
              </span>
            </li>
            <li className="flex items-center space-x-3">
              <Phone size={16} className="text-gold flex-shrink-0" />
              <a href="tel:+18506372001" className="hover:text-charcoal transition-colors">+1 (850) 637-2001</a>
            </li>
            <li className="flex items-center space-x-3">
              <Mail size={16} className="text-gold flex-shrink-0" />
              <span>contact@epiphanyskincare.com</span>
            </li>
          </ul>
          <div className="border-t border-beige/30 pt-3">
            <p className="font-cormorant text-xs text-charcoal/60">
              Hours: Tue - Fri 9am-6pm | Sat 9am-4pm
            </p>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="bg-charcoal text-ivory/60 py-6 text-center font-inter text-2xs tracking-widest uppercase">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Epiphany Skincare. All Rights Reserved.</span>
          <div className="flex space-x-6">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/admin" className="hover:text-gold transition-colors font-semibold">Admin Panel</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

'use strict';
'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ContactPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 80, damping: 15 } }
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          subject: formData.subject,
          message: formData.message
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to send message');
      }

      setStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'General Inquiry',
        message: '',
      });
    } catch (err: any) {
      console.error('Contact form submission error:', err);
      setStatus('error');
      setErrorMsg(err.message || 'An error occurred while sending your message. Please try again.');
    }
  };

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-6">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Get in Touch
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl text-charcoal font-light">
          Contact Our Sanctuary
        </h1>
        <p className="font-cormorant text-xl text-charcoal/70">
          Have a question about Katrina''s custom services or the ES Naturals product line? Fill out our form or call us directly.
        </p>
      </section>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        {/* Info Grid */}
        <motion.div variants={itemVariants} className="lg:col-span-5 space-y-8">
          {/* Main Info */}
          <div className="bg-cream border border-beige/40 p-8 rounded-sm space-y-6 shadow-2xs">
            <h3 className="font-playfair text-xl text-charcoal font-light">Epiphany Skincare</h3>
            
            <div className="space-y-4 font-inter text-xs text-charcoal/80">
              <div className="flex items-start space-x-3">
                <MapPin size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>
                  24 N Tarragona St<br />
                  Pensacola, Florida
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone size={16} className="text-gold flex-shrink-0" />
                <a href="tel:+18506372001" className="hover:text-charcoal transition-colors">+1 (850) 637-2001</a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail size={16} className="text-gold flex-shrink-0" />
                <span>contact@epiphanyskincare.com</span>
              </div>
            </div>

            <div className="border-t border-beige/35 pt-4 space-y-2">
              <h4 className="font-playfair text-xs tracking-wider uppercase text-charcoal/70 font-semibold">Sanctuary Hours</h4>
              <div className="grid grid-cols-2 gap-y-1 font-inter text-[11px] text-charcoal/60">
                <span>Tuesday - Friday:</span>
                <span className="text-right font-medium">9:00 AM - 6:00 PM</span>
                <span>Saturday:</span>
                <span className="text-right font-medium">9:00 AM - 4:00 PM</span>
                <span>Sunday & Monday:</span>
                <span className="text-right font-medium">Closed</span>
              </div>
            </div>
          </div>

          {/* Map guidelines */}
          <div className="border border-beige/35 p-6 rounded-sm bg-white space-y-3 font-inter text-xs">
            <h4 className="font-playfair text-xs tracking-wider uppercase text-charcoal/80 font-bold">Parking & Finding Us</h4>
            <p className="text-charcoal/60 leading-relaxed">
              Our studio is located inside the Tarragona St commercial block in downtown Pensacola. Free street-side parking is available directly in front of the building, and a public parking lot is situated one block south near Government St.
            </p>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div variants={itemVariants} className="lg:col-span-7 bg-white border border-beige/40 p-8 rounded-sm shadow-md space-y-6">
          <div className="border-b border-beige/35 pb-3">
            <h3 className="font-playfair text-xl text-charcoal font-light">Send an Inquiry</h3>
            <p className="font-cormorant text-sm text-charcoal/60">Katrina will respond to your messages within 24 business hours.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Your Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Phone (Optional)</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Subject</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-charcoal/80 cursor-pointer"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Product Question">Product Question</option>
                  <option value="Appointment Request">Appointment Request</option>
                  <option value="ES Naturals Support">ES Naturals Support</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Message</label>
              <textarea
                name="message"
                required
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
              />
            </div>

            {status === 'error' && (
              <div className="flex items-center space-x-2 text-rose-600 bg-rose-50/50 p-3 rounded-xs border border-rose-200">
                <ShieldAlert size={16} />
                <p className="font-inter text-2xs font-medium">{errorMsg}</p>
              </div>
            )}

            {status === 'success' && (
              <p className="font-inter text-2xs text-emerald-800 font-semibold bg-emerald-50/50 p-3 rounded-xs border border-emerald-200">
                ✓ Thank you! Your message has been sent successfully. Katrina will contact you shortly.
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm hover:bg-gold-dark transition-all duration-300 shadow-md flex items-center justify-center space-x-2 cursor-pointer"
            >
              {status === 'loading' ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Send size={12} className="mr-1" />
              )}
              <span>Send Inquiry Message</span>
            </button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}

'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Clock, DollarSign, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
// Removed Supabase import

// Full fallback service catalog
const fallbackServices = [
  {
    id: '01010101-0101-0101-0101-010101010101',
    category: 'Facials',
    name: 'Custom Signature Facial',
    slug: 'custom-signature-facial',
    description: "Katrina's signature bespoke treatment. Custom blended to address hydration, congestion, and brightness. Includes a double cleanse, gentle exfoliation, facial massage, and targeted serum infusion.",
    benefits: ['Restores natural skin radiance', 'Tailored exactly to your skin needs', 'Deeply hydrates and relaxes'],
    duration_minutes: 60,
    price: 120.00,
    image_url: '/images/services/signature_facial.png',
  },
  {
    id: '02020202-0202-0202-0202-020202020202',
    category: 'Anti-Aging',
    name: 'Anti-Aging Collagen Boost Facial',
    slug: 'anti-aging-collagen-boost',
    description: 'Advanced cellular rejuvenation therapy using microcurrent and red light LED to stimulate collagen synthesis, reduce fine lines, and sculpt facial contours.',
    benefits: ['Stimulates collagen production', 'Visible lifting and contouring', 'Reduces appearance of fine lines and wrinkles'],
    duration_minutes: 75,
    price: 160.00,
    image_url: '/images/services/collagen_boost.png',
  },
  {
    id: '03030303-0303-0303-0303-030303030303',
    category: 'Acne Treatments',
    name: 'Acne Purifying Treatment',
    slug: 'acne-purifying-treatment',
    description: 'A clarifying facial utilizing high-frequency extraction, salicylic acid peel, and blue LED light therapy to target bacteria, clear blackheads, and soothe inflammation.',
    benefits: ['Deeply cleanses congested pores', 'Calms active redness and swelling', 'Helps prevent future breakout cycles'],
    duration_minutes: 60,
    price: 130.00,
    image_url: '/images/services/acne_purifying.png',
  },
  {
    id: '04040404-0404-0404-0404-040404040404',
    category: 'Customized Treatments',
    name: 'Luxury Microdermabrasion',
    slug: 'luxury-microdermabrasion',
    description: 'Physical exfoliation that buffs away dead skin cells to smooth texture, diminish hyperpigmentation, and enhance absorption of skincare active ingredients.',
    benefits: ['Smoothes rough skin texture', 'Diminishes dark spots and scars', 'Increases product absorption'],
    duration_minutes: 45,
    price: 95.00,
    image_url: '/images/services/microdermabrasion.png',
  },
  {
    id: '05050505-0505-0505-0505-050505050505',
    category: 'Skin Consultations',
    name: 'Comprehensive Skin Consultation',
    slug: 'comprehensive-skin-consultation',
    description: 'A detailed analysis of your skin type, concerns, and lifestyle, resulting in a personalized professional treatment map and a customized home skincare regimen.',
    benefits: ['Professional skin analysis', 'Personalized treatment outline', 'Targeted product recommendation list'],
    duration_minutes: 30,
    price: 50.00,
    image_url: '/images/services/skin_consultation.png',
  }
];

const categories = ['All', 'Facials', 'Anti-Aging', 'Acne Treatments', 'Customized Treatments', 'Skin Consultations'];

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/services');
        const dbServices = await res.json();

        if (!res.ok || !dbServices || dbServices.length === 0) {
          console.warn('Could not load services from API, loading fallback.');
          setServices(fallbackServices);
        } else {
          const mapped = dbServices.map((s: any) => ({
            id: s._id || s.id,
            category: s.category,
            name: s.name,
            slug: s.slug,
            description: s.description,
            benefits: s.benefits || [],
            duration_minutes: s.durationMinutes || s.duration_minutes,
            price: s.price,
            image_url: s.imageUrl || s.image_url || '/images/services/signature_facial.png'
          }));
          setServices(mapped);
        }
      } catch (err) {
        console.error('Fetch services error:', err);
        setServices(fallbackServices);
      } finally {
        setIsLoading(false);
      }
    }

    fetchServices();
  }, []);

  const filteredServices = selectedCategory === 'All'
    ? services
    : services.filter(s => s.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-6">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Epiphany Treatment Menu
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-charcoal font-light">
          Clinical Facial Modalities
        </h1>
        <p className="font-cormorant text-xl text-charcoal/70">
          Tailored skin solutions designed to restore skin health, combat aging, and treat acne using advanced esthetic techniques.
        </p>
      </section>

      {/* Category Navigation tabs */}
      <div className="flex flex-wrap justify-center gap-3 border-b border-beige/40 pb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-sm font-inter text-xs tracking-wider uppercase transition-all duration-300 ${
              selectedCategory === cat
                ? 'bg-gold text-white shadow-xs'
                : 'bg-cream text-charcoal/80 hover:bg-beige/30 border border-beige/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Service Listings */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20 text-charcoal/50 font-inter text-xs tracking-widest uppercase">
          <span>Retrieving Service Menu...</span>
        </div>
      ) : (
        <div className="space-y-16">
          {filteredServices.length === 0 ? (
            <div className="text-center py-20 bg-cream border border-beige/40 rounded-sm">
              <AlertCircle className="mx-auto text-beige mb-3" size={24} />
              <p className="font-cormorant text-xl text-charcoal/70">No treatments available in this category.</p>
            </div>
          ) : (
            filteredServices.map((service, index) => (
              <motion.div
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.8 }}
                key={service.id}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 border-b border-beige/20 pb-16 items-center ${
                  index % 2 === 1 ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Photo */}
                <div className={`lg:col-span-5 relative group ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="absolute inset-0 border border-gold translate-x-3 translate-y-3 rounded-sm pointer-events-none transition-transform duration-500 group-hover:translate-x-1.5 group-hover:translate-y-1.5" />
                  <div className="bg-cream border border-beige/40 rounded-sm overflow-hidden aspect-video relative shadow-md">
                    <img
                      src={service.image_url || '/images/services/signature_facial.png'}
                      alt={service.name}
                      className="w-full h-full object-cover luxury-img-hover"
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-2">
                    <span className="font-inter text-2xs tracking-widest uppercase text-gold-dark font-semibold">
                      {service.category}
                    </span>
                    <h3 className="font-playfair text-2xl sm:text-3xl text-charcoal font-light">
                      {service.name}
                    </h3>
                  </div>

                  <p className="font-inter text-sm text-charcoal/70 leading-relaxed">
                    {service.description}
                  </p>

                  {/* Benefits */}
                  {service.benefits && service.benefits.length > 0 && (
                    <div className="space-y-2.5 bg-cream/30 p-5 border border-beige/30 rounded-xs">
                      <h4 className="font-playfair text-xs tracking-wider uppercase text-charcoal/80 font-bold flex items-center">
                        <Sparkles size={14} className="text-gold mr-2" />
                        Key Benefits
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-inter text-charcoal/60">
                        {service.benefits.map((b: string, i: number) => (
                          <li key={i} className="flex items-start">
                            <span className="text-gold mr-2">&#8226;</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Duration, Pricing & Call-to-action */}
                  <div className="flex flex-wrap items-center justify-between gap-6 pt-4 border-t border-beige/30">
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center text-xs text-charcoal/65">
                        <Clock size={16} className="text-gold mr-2" />
                        <span>{service.duration_minutes} Mins</span>
                      </div>
                      <div className="flex items-center text-xs font-semibold text-charcoal">
                        <DollarSign size={16} className="text-gold mr-0.5" />
                        <span>${Number(service.price).toFixed(2)}</span>
                      </div>
                    </div>

                    <Link
                      href="/booking"
                      className="bg-charcoal text-white hover:bg-gold font-inter text-2xs tracking-widest uppercase px-6 py-3.5 transition-colors duration-300 rounded-sm flex items-center space-x-2"
                    >
                      <Calendar size={12} />
                      <span>Book Appointment</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

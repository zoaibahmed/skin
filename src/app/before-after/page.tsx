'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import { motion } from 'framer-motion';

// Fallback gallery items
const fallbackGallery = [
  {
    id: 'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f1',
    title: 'Acne Clearing Journey',
    description: 'Client struggled with persistent hormonal acne and congestion. A series of 4 Acne Purifying Treatments combined with a home regimen of Chamomile Cleansing Milk cleared congestion and restored calm.',
    category: 'Acne Treatment',
    before_image_url: '/images/gallery/acne-before.png',
    after_image_url: '/images/gallery/acne-after.png',
    treatment_duration: '4 Weeks',
  },
  {
    id: 'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f2',
    title: 'Anti-Aging Cellular Lift',
    description: 'Client wanted to improve sagging skin and depth of lines around eyes and mouth. Standard course of 3 Anti-Aging Collagen Boost Facials resulted in tighter contours and glowing skin texture.',
    category: 'Anti-Aging',
    before_image_url: '/images/gallery/acne-before.png', // Fallback swap
    after_image_url: '/images/gallery/acne-after.png', // Fallback swap
    treatment_duration: '6 Weeks',
  }
];

const categories = ['All', 'Acne Treatment', 'Anti-Aging', 'Peels'];

export default function BeforeAfterPage() {
  const [gallery, setGallery] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchGallery() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/gallery');
        if (!res.ok) {
          setGallery(fallbackGallery);
          return;
        }
        const data = await res.json();
        if (!data || data.length === 0 || data.error) {
          setGallery(fallbackGallery);
        } else {
          const mapped = data.map((item: any) => ({
            id: item._id || item.id,
            title: item.title,
            description: item.description,
            category: item.category,
            before_image_url: item.beforeImageUrl || item.before_image_url,
            after_image_url: item.afterImageUrl || item.after_image_url,
            treatment_duration: item.treatmentDuration || item.treatment_duration,
          }));
          setGallery(mapped);
        }
      } catch (err) {
        console.error('Fetch gallery error:', err);
        setGallery(fallbackGallery);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGallery();
  }, []);

  const filteredGallery = selectedCategory === 'All'
    ? gallery
    : gallery.filter(g => g.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-6">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Proven Skin Transformations
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl text-charcoal font-light">
          Before & After Gallery
        </h1>
        <p className="font-cormorant text-xl text-charcoal/70">
          Real results achieved at Epiphany Skincare. Slide each card to compare client skin texture and clarity changes.
        </p>
      </section>

      {/* Category selector */}
      <div className="flex flex-wrap justify-center gap-3 border-b border-beige/40 pb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2.5 rounded-sm font-inter text-xs tracking-wider uppercase transition-all duration-300 ${
              selectedCategory === cat
                ? 'bg-gold text-white'
                : 'bg-cream text-charcoal/80 hover:bg-beige/20 border border-beige/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of sliders */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20 text-charcoal/50 font-inter text-xs tracking-widest uppercase">
          <span>Loading Visual Proof...</span>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-45px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16"
        >
          {filteredGallery.length === 0 ? (
            <div className="col-span-2 text-center py-20 bg-cream border border-beige/40 rounded-sm">
              <AlertCircle className="mx-auto text-beige mb-3" size={24} />
              <p className="font-cormorant text-xl text-charcoal/70">No results found in this category.</p>
            </div>
          ) : (
            filteredGallery.map((item) => (
              <motion.div
                key={item.id}
                variants={{
                  hidden: { opacity: 0, y: 25 },
                  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 70, damping: 15 } }
                }}
                className="space-y-6 bg-white border border-beige/35 p-6 rounded-sm hover:shadow-xs transition-shadow luxury-card-hover"
              >
                <BeforeAfterSlider
                  beforeImage={item.before_image_url}
                  afterImage={item.after_image_url}
                  beforeLabel="Before"
                  afterLabel={`After ${item.treatment_duration}`}
                />

                <div className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-playfair text-xl text-charcoal font-light">{item.title}</h3>
                    <span className="bg-cream border border-beige/40 font-inter text-[10px] tracking-widest uppercase px-2.5 py-1 text-gold-dark font-semibold">
                      {item.treatment_duration}
                    </span>
                  </div>
                  <p className="font-inter text-xs text-charcoal/65 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      )}
    </div>
  );
}

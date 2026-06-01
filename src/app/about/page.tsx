'use strict';
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, ShieldCheck, Star, Heart, MapPin } from 'lucide-react';

const timelineEvents = [
  {
    year: '2014',
    title: 'Licensed Esthetician & Early Career',
    desc: 'Katrina graduated at the top of her class and became a Licensed Esthetician, working under leading clinical dermatologists in Florida.',
  },
  {
    year: '2017',
    title: 'Developing ES Naturals',
    desc: 'Noticing clients with hyper-sensitive skin reacting to harsh clinical chemical lines, Katrina began compounding her own organic formulas under the "ES Naturals" brand.',
  },
  {
    year: '2020',
    title: 'Launching the Pensacola Sanctuary',
    desc: 'Opened her private solo clinical studio at 24 N Tarragona St, providing a highly personalized, custom skin treatment environment.',
  },
  {
    year: '2026',
    title: 'Epiphany Skincare Unified Platform',
    desc: 'Katrina officially merges ES Naturals and her booking ecosystem into a single premium custom skincare brand: Epiphany Skincare.',
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-24 md:space-y-36 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Hero Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-block bg-beige/40 border border-beige/60 px-4 py-1.5 rounded-full text-3xs uppercase tracking-widest text-gold-dark font-semibold"
        >
          Our Story
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="font-playfair text-4xl sm:text-5xl lg:text-6xl text-charcoal font-light"
        >
          Katrina & Epiphany
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="font-cormorant text-xl sm:text-2xl text-charcoal/70 leading-relaxed"
        >
          Bespoke esthetics driven by clinical results and natural ingredients.
        </motion.p>
      </section>

      {/* Meet Katrina Layout */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center"
      >
        <div className="lg:col-span-5 relative aspect-[4/5] bg-cream rounded-sm border border-beige overflow-hidden shadow-lg group">
          <div className="absolute inset-0 border border-gold translate-x-4 translate-y-4 rounded-sm pointer-events-none transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2" />
          <img
            src="/images/katrina_about_session.png"
            alt="Katrina - Esthetician"
            className="w-full h-full object-cover luxury-img-hover"
          />
        </div>
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-playfair text-2xl sm:text-3xl text-charcoal font-light">
            My Passion for Skin Health
          </h2>
          <div className="font-inter text-sm text-charcoal/70 space-y-4 leading-relaxed">
            <p>
              Skincare is more than just surface beauty; it is an act of deep self-care and barrier health. Over the last twelve years, I have seen clients struggle with skin conditions that impact their confidence, from hormonal acne and pigmentation to premature aging.
            </p>
            <p>
              My clinical philosophy is rooted in **skin intelligence**. The skin is a living, breathing organ that responds dynamically to its environment, stress, and chemistry. Instead of forcing immediate, aggressive peeling or stripping the protective barrier, my treatments focus on calming inflammation, supporting cellular renewal, and supplying nutrients.
            </p>
            <p>
              Every facial and service I offer at Epiphany Skincare is customized. I analyze your barrier strength, hydration level, and skin concerns during every appointment, adjusting my clinical devices (microcurrent, LED light, microdermabrasion) and ES Naturals active botanical products to give you immediate radiance and long-term health.
            </p>
          </div>
          <div className="pt-4 flex flex-wrap gap-4 border-t border-beige/40">
            <div className="flex items-center space-x-2 bg-cream px-4 py-2 border border-beige/35 rounded-xs text-xs text-charcoal/80">
              <Award size={16} className="text-gold" />
              <span>Licensed Medical Esthetician</span>
            </div>
            <div className="flex items-center space-x-2 bg-cream px-4 py-2 border border-beige/35 rounded-xs text-xs text-charcoal/80">
              <ShieldCheck size={16} className="text-gold" />
              <span>Certified in Advanced Chemical Peels</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Animated Timeline */}
      <section className="space-y-16">
        <div className="text-center space-y-2">
          <h2 className="font-playfair text-3xl text-charcoal font-light">Our Journey</h2>
          <p className="font-cormorant text-lg text-charcoal/60">A decade of healing skin in Pensacola, Florida.</p>
        </div>

        <div className="relative max-w-3xl mx-auto border-l-2 border-beige/60 pl-8 space-y-12 py-4">
          {timelineEvents.map((event, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 0.8 }}
              className="relative"
            >
              {/* Timeline dot */}
              <div className="absolute left-[-41px] top-1 w-6 h-6 rounded-full bg-ivory border-2 border-gold flex items-center justify-center shadow-xs">
                <div className="w-2 h-2 rounded-full bg-gold" />
              </div>

              <div className="space-y-2">
                <span className="font-inter text-sm font-bold text-gold-dark">{event.year}</span>
                <h3 className="font-playfair text-xl text-charcoal">{event.title}</h3>
                <p className="font-inter text-xs text-charcoal/60 leading-relaxed max-w-xl">
                  {event.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Philosophy Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.15
            }
          }
        }}
        className="bg-cream/40 border border-beige/40 p-8 md:p-16 rounded-sm text-center space-y-8"
      >
        <h2 className="font-playfair text-3xl text-charcoal font-light">The Epiphany Philosophy</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 15 },
              visible: { opacity: 1, y: 0 }
            }}
            className="space-y-3 p-4 bg-white/60 border border-beige/10 rounded-sm hover:shadow-xs luxury-card-hover"
          >
            <div className="w-12 h-12 bg-white rounded-full border border-beige flex items-center justify-center mx-auto text-gold">
              <Heart size={20} strokeWidth={1.5} />
            </div>
            <h3 className="font-playfair text-lg text-charcoal">Bespoke Customization</h3>
            <p className="font-inter text-xs text-charcoal/65 leading-relaxed">
              No templates, no standard routines. We adjust every product dose, frequency, and device setting to match your exact skin needs.
            </p>
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 15 },
              visible: { opacity: 1, y: 0 }
            }}
            className="space-y-3 p-4 bg-white/60 border border-beige/10 rounded-sm hover:shadow-xs luxury-card-hover"
          >
            <div className="w-12 h-12 bg-white rounded-full border border-beige flex items-center justify-center mx-auto text-gold">
              <ShieldCheck size={20} strokeWidth={1.5} />
            </div>
            <h3 className="font-playfair text-lg text-charcoal">Barrier First</h3>
            <p className="font-inter text-xs text-charcoal/65 leading-relaxed">
              We never compromise barrier integrity. We heal and fortify the lipid envelope before triggering advanced cell turnover.
            </p>
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 15 },
              visible: { opacity: 1, y: 0 }
            }}
            className="space-y-3 p-4 bg-white/60 border border-beige/10 rounded-sm hover:shadow-xs luxury-card-hover"
          >
            <div className="w-12 h-12 bg-white rounded-full border border-beige flex items-center justify-center mx-auto text-gold">
              <Star size={20} strokeWidth={1.5} />
            </div>
            <h3 className="font-playfair text-lg text-charcoal">Certified Botanicals</h3>
            <p className="font-inter text-xs text-charcoal/65 leading-relaxed">
              We harness ES Naturals cold-pressed rosehip, chamomile, and active seed oils for maximum antioxidant infusion.
            </p>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}

'use strict';
'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Sparkles, MapPin, Calendar, ShoppingBag, ChevronRight, Award, ShieldCheck, Heart } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';

// Mock services for quick presentation
const featuredServices = [
  {
    id: '01010101-0101-0101-0101-010101010101',
    name: 'Custom Signature Facial',
    category: 'Facials',
    price: 120.00,
    duration: 60,
    slug: 'custom-signature-facial',
    image: '/images/services/signature_facial.png',
    desc: "Katrina's signature bespoke treatment. Custom blended to address hydration, congestion, and brightness."
  },
  {
    id: '02020202-0202-0202-0202-020202020202',
    name: 'Anti-Aging Collagen Boost',
    category: 'Anti-Aging',
    price: 160.00,
    duration: 75,
    slug: 'anti-aging-collagen-boost',
    image: '/images/services/collagen_boost.png',
    desc: 'Advanced cellular rejuvenation therapy using microcurrent and red LED to stimulate collagen.'
  },
  {
    id: '03030303-0303-0303-0303-030303030303',
    name: 'Acne Purifying Treatment',
    category: 'Acne Treatments',
    price: 130.00,
    duration: 60,
    slug: 'acne-purifying-treatment',
    image: '/images/services/acne_purifying.png',
    desc: 'A clarifying facial utilizing high-frequency extraction, salicylic acid, and blue LED light.'
  }
];

// Mock products matching seed data
const featuredProducts = [
  {
    id: '99999999-9999-9999-9999-999999999991',
    name: 'ES Naturals Chamomile Cleansing Milk',
    collection: 'ES Naturals Collection',
    price: 32.00,
    slug: 'es-naturals-chamomile-cleansing-milk',
    image: '/images/products/cleansing-milk.png',
    desc: 'A velvety, organic cleansing milk infused with German Chamomile and Calendula.'
  },
  {
    id: '99999999-9999-9999-9999-999999999992',
    name: 'ES Naturals Vitamin C Glow Serum',
    collection: 'ES Naturals Collection',
    price: 58.00,
    slug: 'es-naturals-vitamin-c-glow-serum',
    image: '/images/products/vitamin-c.png',
    desc: 'A stable, high-potency Vitamin C serum to defend against environmental stressors.'
  },
  {
    id: '99999999-9999-9999-9999-999999999993',
    name: 'ES Naturals Rosehip Hydrating Cream',
    collection: 'ES Naturals Collection',
    price: 45.00,
    salePrice: 39.99,
    slug: 'es-naturals-rosehip-hydrating-cream',
    image: '/images/products/rosehip-cream.png',
    desc: 'An ultra-nourishing, botanical face cream rich in cold-pressed Rosehip Seed Oil.'
  }
];

const googleReviews = [
  {
    name: 'Sarah Jenkins',
    stars: 5,
    source: 'Google Review',
    text: 'Katrina is absolutely amazing! She analysed my skin thoroughly and recommended products that finally cleared my adult acne. Her clinic in Tarragona St is beautiful and peaceful.'
  },
  {
    name: 'Elizabeth Thorne',
    stars: 5,
    source: 'Google Review',
    text: 'I booked the Anti-Aging Collagen Boost Facial and my skin felt so lifted and plump. The whole experience feels incredibly luxurious and professional. Katrina is a master.'
  },
  {
    name: 'Maria Rodriguez',
    stars: 5,
    source: 'Client Testimonial',
    text: 'The ES Naturals Rosehip Hydrating Cream is a miracle worker. My dry skin stays moisturized all day without feeling greasy. Best custom skincare platform in Pensacola!'
  }
];

export default function HomePage() {
  const addToCart = useSkincareStore((state) => state.addToCart);
  const toggleWishlist = useSkincareStore((state) => state.toggleWishlist);
  const isInWishlist = useSkincareStore((state) => state.isInWishlist);

  const handleQuickAdd = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.salePrice,
      imageUrl: product.image,
      collection: product.collection
    }, 1);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 80,
        damping: 15
      }
    }
  };

  return (
    <div className="space-y-24 md:space-y-36 pb-24">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-ivory overflow-hidden px-6 pt-16 lg:pt-20 border-b border-beige/25">
        {/* Soft atmospheric gradient backdrops */}
        <div className="absolute top-[-30%] left-[-20%] w-[60%] h-[70%] rounded-full bg-rose/10 blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] rounded-full bg-sage/8 blur-[110px] pointer-events-none" />
        <div className="absolute top-[20%] right-[30%] w-[30%] h-[30%] rounded-full bg-gold/5 blur-[90px] pointer-events-none" />

        {/* Ambient Floating Dust Particles (Micro-animations) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-gold/30"
              style={{
                top: `${15 + i * 15}%`,
                left: `${10 + (i * 17) % 80}%`,
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, 15, 0],
                opacity: [0.1, 0.6, 0.1],
                scale: [1, 1.3, 1]
              }}
              transition={{
                duration: 8 + i * 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center z-10 py-12">
          {/* Left Column: Premium Editorial Copy */}
          <div className="lg:col-span-7 text-left space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center space-x-2 bg-beige/35 px-4 py-2 border border-beige/50 rounded-full"
            >
              <Sparkles size={12} className="text-gold" />
              <span className="font-inter text-[8px] sm:text-[9px] tracking-[0.3em] uppercase text-charcoal/80">
                A sanctuary of clinical esthetics & organic healing
              </span>
            </motion.div>

            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 1.0 }}
                className="font-playfair text-4xl sm:text-6xl xl:text-7xl leading-tight text-charcoal font-light"
              >
                Unveil Your Skin’s <br />
                <span className="font-cormorant italic text-gold-dark relative">
                  True Epiphany
                  <span className="absolute bottom-1 left-0 w-full h-[2px] bg-gold/25" />
                </span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1.0 }}
                className="font-cormorant text-base sm:text-xl text-charcoal/70 max-w-xl leading-relaxed italic"
              >
                "Skin health is not a standard template; it is a bespoke botanical journey. Let us guide your barrier back to radiant, cellular balance."
              </motion.p>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 1.0 }}
              className="font-inter text-xs text-charcoal/60 leading-relaxed max-w-lg"
            >
              Indulge in clinical facials, cellular age-reversing light therapies, and plant-powered organic recovery formulas crafted by solo Licensed Esthetician Katrina in historic Pensacola, Florida.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="flex flex-col sm:flex-row justify-start items-center gap-4 pt-2"
            >
              <Link
                href="/booking"
                className="group relative bg-[#1F2020] text-white font-inter text-xs tracking-[0.2em] uppercase px-8 py-4.5 rounded-sm hover:bg-gold transition-all duration-500 shadow-md hover:shadow-lg w-full sm:w-auto text-center"
              >
                Book Appointment
              </Link>
              <Link
                href="/shop"
                className="border border-beige hover:border-charcoal bg-white/50 backdrop-blur-xs text-charcoal font-inter text-xs tracking-[0.2em] uppercase px-8 py-4.5 rounded-sm transition-all duration-500 w-full sm:w-auto text-center hover:bg-cream/40"
              >
                Shop ES Naturals
              </Link>
            </motion.div>
          </div>

          {/* Right Column: Layered Aesthetic Frame */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 1.2, type: 'spring' }}
              className="relative w-full max-w-[420px] aspect-[4/5] animate-float"
            >
              {/* Back Gold-Laced Accent Frame */}
              <div className="absolute inset-0 border border-gold translate-x-4 translate-y-4 rounded-xs pointer-events-none transition-transform duration-700" />
              
              {/* Image Frame */}
              <div className="w-full h-full bg-cream border border-beige/60 overflow-hidden rounded-xs relative shadow-2xl">
                <motion.img
                  src="/images/brand/luxury-hero-skincare.png"
                  alt="Epiphany Skincare Luxury Formulas"
                  className="w-full h-full object-cover luxury-img-hover"
                  whileHover={{ scale: 1.04 }}
                  transition={{ duration: 1.2 }}
                />
                
                {/* Floating glassmorphic badge */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/70 backdrop-blur-md border border-white/50 p-4 rounded-xs text-center shadow-md">
                  <p className="font-cormorant text-xs text-gold-dark tracking-wider uppercase font-semibold">ESTHETICIAN CURATED</p>
                  <p className="font-playfair text-[10px] text-charcoal tracking-widest uppercase mt-0.5">100% Pure Organic Healing</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Down Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none hidden md:block">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center space-y-1.5"
          >
            <span className="font-inter text-[8px] tracking-[0.25em] uppercase text-charcoal/30">Scroll Ritual</span>
            <div className="w-[14px] h-[24px] border border-charcoal/20 rounded-full flex justify-center p-1">
              <div className="w-1 h-1 bg-gold rounded-full" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. BRAND STORY / KATRINA INTRO */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center"
      >
        {/* Photo panel */}
        <div className="lg:col-span-5 relative group">
          <div className="absolute inset-0 border border-gold translate-x-4 translate-y-4 rounded-sm pointer-events-none transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-2" />
          <div className="bg-cream border border-beige/60 overflow-hidden rounded-sm relative aspect-[4/5] shadow-lg">
            <img
              src="/images/katrina_portrait_home.png"
              alt="Katrina - Licensed Esthetician"
              className="w-full h-full object-cover luxury-img-hover"
            />
          </div>
        </div>

        {/* Story Text Panel */}
        <div className="lg:col-span-7 space-y-6">
          <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
            Meed Your Esthetician
          </span>
          <h2 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
            Katrina’s Sanctuary & Vision
          </h2>
          <p className="font-cormorant text-xl text-charcoal/80 italic leading-relaxed">
            "Your skin is unique, and its care should be equally bespoke. At Epiphany Skincare, I combine advanced cellular treatments with organic botanicals to support your skin’s natural intelligence."
          </p>
          <div className="font-inter text-sm text-charcoal/70 space-y-4 leading-relaxed">
            <p>
              Katrina is a solo Licensed Esthetician with over a decade of clinical and holistic skin training. Her sanctuary, located at <strong>24 N Tarragona St in Pensacola</strong>, offers an intimate, high-end environment where clients receive completely tailored facials, targeted anti-aging therapies, and personalized acne solutions.
            </p>
            <p>
              Originally formulating <strong>ES Naturals</strong> to address clients seeking organic, plant-powered healing, Katrina has merged her custom formulations with advanced clinical modalities under the new <strong>Epiphany Skincare</strong> brand. This unified platform provides customers with a seamless, high-end ecosystem for both professional scheduling and retail skincare.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-beige/40">
            <div className="flex items-center space-x-3 text-xs text-charcoal/70">
              <Award size={18} className="text-gold" />
              <span>Licensed & Certified Esthetician</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-charcoal/70">
              <ShieldCheck size={18} className="text-gold" />
              <span>100% Organic ES Naturals Line</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. FEATURED SERVICES */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="botanical-glow-gradient py-20 md:py-28 border-y border-beige/20 shadow-2xs"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-16">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
            <div className="space-y-2">
              <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
                Clinical Modalities
              </span>
              <h2 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
                Bespoke Treatment Menu
              </h2>
            </div>
            <Link
              href="/services"
              className="group inline-flex items-center font-inter text-xs tracking-wider uppercase text-gold-dark hover:text-charcoal transition-colors duration-300"
            >
              <span>View All Services</span>
              <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredServices.map((service) => (
              <motion.div
                variants={itemVariants}
                key={service.id}
                className="bg-white border border-beige/50 rounded-sm overflow-hidden flex flex-col justify-between group luxury-card-hover shadow-2xs"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover luxury-img-hover"
                  />
                  <div className="absolute top-4 left-4 bg-ivory/90 backdrop-blur-xs text-charcoal text-3xs tracking-widest uppercase px-2.5 py-1.5 rounded-xs font-semibold">
                    {service.category}
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="font-playfair text-lg text-charcoal group-hover:text-gold-dark transition-colors">
                        {service.name}
                      </h3>
                      <span className="font-inter text-sm font-semibold text-charcoal/80">
                        ${service.price}
                      </span>
                    </div>
                    <p className="font-inter text-xs text-charcoal/60 leading-relaxed">
                      {service.desc}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-2xs tracking-wider uppercase text-charcoal/70 border-t border-beige/30 pt-4">
                    <span>{service.duration} Mins</span>
                    <Link
                      href="/booking"
                      className="text-gold-dark hover:text-charcoal flex items-center font-semibold font-inter uppercase"
                    >
                      <span>Book</span>
                      <ChevronRight size={10} className="ml-0.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. FEATURED PRODUCTS (SHOP PREVIEW) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="max-w-7xl mx-auto px-6 md:px-12 space-y-16"
      >
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div className="space-y-2">
            <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
              Shop Katrina’s Formulas
            </span>
            <h2 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
              The ES Naturals Collection
            </h2>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center font-inter text-xs tracking-wider uppercase text-gold-dark hover:text-charcoal transition-colors duration-300"
          >
            <span>Browse Full Store</span>
            <ChevronRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredProducts.map((product) => {
            const hasSale = !!product.salePrice;
            const wishlistitem = {
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              imageUrl: product.image
            };
            const isFav = isInWishlist(product.id);

            return (
              <motion.div
                variants={itemVariants}
                key={product.id}
                className="bg-white border border-beige/40 rounded-sm p-4 relative group flex flex-col justify-between luxury-card-hover shadow-2xs"
              >
                {/* Wishlist and sale badges */}
                <div className="absolute top-6 right-6 z-10 flex flex-col gap-2">
                  <button
                    onClick={() => toggleWishlist(wishlistitem)}
                    className="p-2 bg-white/80 backdrop-blur-xs rounded-full border border-beige/50 text-charcoal/50 hover:text-rose transition-colors cursor-pointer"
                  >
                    <Heart size={16} fill={isFav ? '#E8D5D0' : 'none'} stroke={isFav ? '#E8D5D0' : 'currentColor'} />
                  </button>
                </div>
                {hasSale && (
                  <span className="absolute top-6 left-6 z-10 bg-rose text-charcoal font-inter text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-xs">
                    Sale
                  </span>
                )}

                <div className="space-y-4">
                  {/* Image container */}
                  <Link href={`/shop/${product.slug}`} className="block aspect-[4/5] bg-cream rounded-xs overflow-hidden relative border border-beige/10">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover luxury-img-hover"
                    />
                  </Link>

                  {/* Text details */}
                  <div className="space-y-2 text-center px-2">
                    <p className="font-cormorant text-xs text-gold-dark tracking-wider">{product.collection}</p>
                    <h3 className="font-playfair text-base text-charcoal min-h-[3rem] line-clamp-2">
                      <Link href={`/shop/${product.slug}`} className="hover:text-gold-dark transition-colors">
                        {product.name}
                      </Link>
                    </h3>
                    <div className="flex justify-center items-center space-x-2 font-inter text-sm">
                      {hasSale ? (
                        <>
                          <span className="text-charcoal/40 line-through">${product.price.toFixed(2)}</span>
                          <span className="text-charcoal font-semibold">${product.salePrice?.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-charcoal font-semibold">${product.price.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleQuickAdd(product)}
                  className="w-full mt-6 bg-charcoal text-white font-inter text-3xs tracking-widest uppercase py-3.5 hover:bg-gold transition-colors duration-300 rounded-sm flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <ShoppingBag size={12} />
                  <span>Add to Cart</span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 5. BEFORE & AFTER GALLERY PREVIEW */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="blush-pearl-gradient py-20 border-y border-beige/20 shadow-2xs"
      >
        <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
          <div className="space-y-2">
            <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
              Proven Results
            </span>
            <h2 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
              Acne Clearance Journey
            </h2>
            <p className="font-cormorant text-lg text-charcoal/70 max-w-xl mx-auto">
              Real results achieved by Katrina. Undergoing 4 weeks of Purifying Acne Facials alongside a custom ES Naturals home regimen.
            </p>
          </div>

          <BeforeAfterSlider
            beforeImage="/images/gallery/acne-before.png"
            afterImage="/images/gallery/acne-after.png"
            beforeLabel="Before Treatment"
            afterLabel="After 4 Weeks"
          />

          <div>
            <Link
              href="/before-after"
              className="inline-flex border-b border-gold text-charcoal font-inter text-xs tracking-widest uppercase pb-1 hover:text-gold-dark hover:border-gold-dark transition-all duration-300"
            >
              View Full Gallery
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 6. GOOGLE REVIEWS & TESTIMONIALS */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="max-w-7xl mx-auto px-6 md:px-12 space-y-16"
      >
        <div className="text-center space-y-2">
          <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
            Kind Words
          </span>
          <h2 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
            Customer Testimonials
          </h2>
          <div className="flex justify-center items-center space-x-1 py-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} className="fill-gold text-gold" />
            ))}
            <span className="font-inter text-xs font-semibold text-charcoal/70 ml-2">5.0 Star Rating (Google)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {googleReviews.map((review, i) => (
            <motion.div
              variants={itemVariants}
              key={i}
              className="bg-cream border border-beige/40 p-8 rounded-sm space-y-4 shadow-2xs relative flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex space-x-0.5">
                  {[...Array(review.stars)].map((_, idx) => (
                    <Star key={idx} size={14} className="fill-gold text-gold" />
                  ))}
                </div>
                <p className="font-cormorant text-base text-charcoal/80 leading-relaxed italic">
                  "{review.text}"
                </p>
              </div>

              <div className="flex justify-between items-center border-t border-beige/40 pt-4 mt-4">
                <span className="font-playfair text-sm text-charcoal font-medium">{review.name}</span>
                <span className="font-inter text-3xs uppercase tracking-widest text-gold-dark font-semibold bg-white px-2 py-1 rounded-xs border border-beige/30">
                  {review.source}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 7. CONTACT & LOCATION SANCTUARY PORTAL */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="max-w-5xl mx-auto px-6 py-12"
      >
        <div className="bg-cream/40 border border-beige/50 p-8 md:p-12 rounded-sm grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
              Visit The Sanctuary
            </span>
            <h2 className="font-playfair text-2xl sm:text-3xl text-charcoal font-light">
              Epiphany Pensacola
            </h2>
            <p className="font-inter text-xs text-charcoal/70 leading-relaxed">
              Katrina''s private studio is nested within historic Pensacola. Experience personalized attention and bespoke skin clinical treatments inside a calm, soothing atmosphere.
            </p>
            <div className="space-y-3 font-inter text-xs text-charcoal/80">
              <div className="flex items-start space-x-3">
                <MapPin size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>
                  24 N Tarragona St<br />
                  Pensacola, Florida
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar size={16} className="text-gold flex-shrink-0" />
                <span>By Appointment Only</span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/booking"
                className="inline-flex bg-gold text-white font-inter text-xs tracking-[0.2em] uppercase px-6 py-3.5 rounded-sm hover:bg-gold-dark transition-all duration-300 shadow-md animate-pulse"
              >
                Schedule Visit
              </Link>
            </div>
          </div>

          <div className="aspect-square bg-beige/20 border border-beige/40 rounded-sm overflow-hidden relative flex items-center justify-center p-4">
            {/* Interactive maps/info placeholder */}
            <div className="text-center space-y-4">
              <MapPin size={32} className="text-gold mx-auto stroke-[1.5]" />
              <p className="font-playfair text-base text-charcoal uppercase tracking-wider">Map & Parking</p>
              <p className="font-inter text-xs text-charcoal/50 max-w-[200px] mx-auto leading-relaxed">
                Studio is located near Tarragona St & Government St. Street parking is available nearby.
              </p>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

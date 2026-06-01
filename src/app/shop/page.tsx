'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, Heart, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';
import { motion } from 'framer-motion';
// Removed Supabase import

// Full fallback product catalog
const fallbackProducts = [
  {
    id: '99999999-9999-9999-9999-999999999991',
    category: 'Cleansers',
    name: 'ES Naturals Chamomile Cleansing Milk',
    slug: 'es-naturals-chamomile-cleansing-milk',
    description: 'A velvety, organic cleansing milk infused with German Chamomile and Calendula extracts. Gently dissolves makeup, dirt, and impurities while comforting dry, sensitive, and inflamed skin barriers.',
    price: 32.00,
    sale_price: null,
    sku: 'ES-CHM-CLN-100',
    collection: 'ES Naturals Collection',
    image_url: '/images/products/cleansing-milk.png',
  },
  {
    id: '99999999-9999-9999-9999-999999999992',
    category: 'Serums',
    name: 'ES Naturals Vitamin C Glow Serum',
    slug: 'es-naturals-vitamin-c-glow-serum',
    description: 'A stable, high-potency Vitamin C serum designed to defend against environmental stressors, boost collagen pathways, and unveil a remarkably brighter, more unified skin tone.',
    price: 58.00,
    sale_price: null,
    sku: 'ES-VITC-GLW-30',
    collection: 'ES Naturals Collection',
    image_url: '/images/products/vitamin-c.png',
  },
  {
    id: '99999999-9999-9999-9999-999999999993',
    category: 'Moisturizers',
    name: 'ES Naturals Rosehip Hydrating Cream',
    slug: 'es-naturals-rosehip-hydrating-cream',
    description: 'An ultra-nourishing, botanical face cream rich in cold-pressed Rosehip Seed Oil and Neroli flower water. Formulated to provide lasting cellular hydration and restore protective lipid balance.',
    price: 45.00,
    sale_price: 39.99,
    sku: 'ES-RSH-HYD-50',
    collection: 'ES Naturals Collection',
    image_url: '/images/products/rosehip-cream.png',
  },
  {
    id: '99999999-9999-9999-9999-999999999994',
    category: 'Masks',
    name: 'ES Naturals Soothing Green Tea Mask',
    slug: 'es-naturals-soothing-green-tea-mask',
    description: 'A calming, antioxidant-rich clay mask containing Japanese Matcha Green Tea and White Kaolin clay. Ideal for purifying pores, absorbing excess oils, and comforting stressed, tired skin.',
    price: 38.00,
    sale_price: null,
    sku: 'ES-GNT-MSK-60',
    collection: 'ES Naturals Collection',
    image_url: '/images/products/green-tea-mask.jpg',
  },
  {
    id: '99999999-9999-9999-9999-999999999995',
    category: 'Serums',
    name: 'Epiphany Hydra-Boost Serum',
    slug: 'epiphany-hydra-boost-serum',
    description: 'A clinical-grade, multi-weight Hyaluronic Acid serum that floods the skin across multiple levels. Enhanced with Provitamin B5 (Panthenol) to plump fine lines and reinforce the skin barrier.',
    price: 65.00,
    sale_price: null,
    sku: 'EPI-HYD-BST-30',
    collection: 'Standard',
    image_url: '/images/products/hydra-boost.jpg',
  },
  {
    id: '99999999-9999-9999-9999-999999999996',
    category: 'Moisturizers',
    name: 'Epiphany Ultra-Rich Peptide Moisturizer',
    slug: 'epiphany-ultra-rich-peptide-moisturizer',
    description: 'A high-end, nutrient-dense moisturizer combining five signal peptides, ceramides, and plant squalane. Specifically targeted to reverse volume loss and sagging skin in mature faces.',
    price: 78.00,
    sale_price: null,
    sku: 'EPI-PEP-MST-50',
    collection: 'Standard',
    image_url: '/images/products/peptide-moisturizer.jpg',
  }
];

const categories = ['All', 'Cleansers', 'Serums', 'Moisturizers', 'Masks', 'ES Naturals Collection'];

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [isLoading, setIsLoading] = useState(true);

  const addToCart = useSkincareStore((state) => state.addToCart);
  const toggleWishlist = useSkincareStore((state) => state.toggleWishlist);
  const isInWishlist = useSkincareStore((state) => state.isInWishlist);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/products?category=${selectedCategory}&search=${searchQuery}`);
        const dbProducts = await res.json();

        if (!res.ok || !dbProducts || dbProducts.length === 0) {
          console.warn('Could not load products from API, loading fallback.');
          setProducts(fallbackProducts);
        } else {
          setProducts(dbProducts);
        }
      } catch (err) {
        console.error('Fetch products error:', err);
        setProducts(fallbackProducts);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, [selectedCategory, searchQuery]);

  const handleQuickAdd = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id || product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.sale_price,
      imageUrl: product.image_url,
      collection: product.collection
    }, 1);
  };

  const handleToggleFav = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      id: product.id || product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: product.image_url
    });
  };

  // Filter products
  let filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = true;
    if (selectedCategory !== 'All') {
      if (selectedCategory === 'ES Naturals Collection') {
        matchesCategory = p.collection === 'ES Naturals Collection';
      } else {
        matchesCategory = p.category.toLowerCase() === selectedCategory.toLowerCase();
      }
    }

    return matchesSearch && matchesCategory;
  });

  // Sort products
  if (sortBy === 'price-low') {
    filtered.sort((a, b) => {
      const pA = a.sale_price || a.price;
      const pB = b.sale_price || b.price;
      return pA - pB;
    });
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => {
      const pA = a.sale_price || a.price;
      const pB = b.sale_price || b.price;
      return pB - pA;
    });
  } else if (sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <div className="space-y-12 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-4">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Luxury Skincare Products
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl text-charcoal font-light">
          Shop ES Naturals & Epiphany
        </h1>
        <p className="font-cormorant text-lg text-charcoal/70">
          Discover Katrina''s active botanical formulas and professional clinical remedies to nourish and restore your skin daily.
        </p>
      </section>

      {/* Control bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-beige/40 pb-6">
        {/* Search */}
        <div className="md:col-span-4 relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-charcoal/40">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
          />
        </div>

        {/* Categories Scroller */}
        <div className="md:col-span-5 flex overflow-x-auto gap-2 py-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-sm font-inter text-[10px] tracking-widest uppercase transition-all flex-shrink-0 ${
                selectedCategory === cat
                  ? 'bg-gold text-white'
                  : 'bg-cream text-charcoal/70 border border-beige/30 hover:bg-beige/20'
              }`}
            >
              {cat === 'ES Naturals Collection' ? 'ES Naturals' : cat}
            </button>
          ))}
        </div>

        {/* Sort dropdown */}
        <div className="md:col-span-3 flex items-center justify-end space-x-2">
          <ArrowUpDown size={14} className="text-charcoal/60" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-beige/65 rounded-sm py-1.5 px-2 font-inter text-xs bg-white focus:outline-none focus:border-gold text-charcoal/80 cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Product Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Product grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20 text-charcoal/50 font-inter text-xs tracking-widest uppercase">
          <span>Loading Collection...</span>
        </div>
      ) : (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-cream border border-beige/40 rounded-sm">
              <p className="font-cormorant text-2xl text-charcoal/70">No products match your search criteria.</p>
              <button
                onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                className="mt-4 text-xs font-inter tracking-widest uppercase border-b border-gold text-gold-dark font-medium"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.08
                  }
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filtered.map((product) => {
                const hasSale = !!product.sale_price;
                const isFav = isInWishlist(product.id || product._id);
                const finalPrice = hasSale ? product.sale_price : product.price;

                return (
                  <motion.div
                    key={product.id || product._id}
                    variants={{
                      hidden: { opacity: 0, y: 15 },
                      visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
                    }}
                  >
                    <Link
                      href={`/shop/${product.slug}`}
                      className="bg-white border border-beige/35 rounded-sm p-4 relative group flex flex-col justify-between hover:shadow-md transition-all duration-500 h-full"
                    >
                      {/* Action badges */}
                      <div className="absolute top-6 right-6 z-10">
                        <button
                          onClick={(e) => handleToggleFav(product, e)}
                          className="p-2 bg-white/90 backdrop-blur-xs rounded-full border border-beige/50 text-charcoal/50 hover:text-rose transition-colors cursor-pointer"
                        >
                          <Heart size={14} fill={isFav ? '#E8D5D0' : 'none'} stroke={isFav ? '#E8D5D0' : 'currentColor'} />
                        </button>
                      </div>

                      {hasSale && (
                        <span className="absolute top-6 left-6 z-10 bg-rose text-charcoal font-inter text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-xs">
                          Sale
                        </span>
                      )}

                      <div className="space-y-4">
                        {/* Image container */}
                        <div className="aspect-[4/5] bg-cream rounded-xs overflow-hidden relative border border-beige/10">
                          <img
                            src={product.image_url || '/images/products/cleansing-milk.png'}
                            alt={product.name}
                            className="w-full h-full object-cover luxury-img-hover"
                          />
                        </div>

                        {/* Info */}
                        <div className="space-y-2 text-center px-2">
                          <p className="font-cormorant text-2xs text-gold-dark tracking-widest uppercase">{product.collection}</p>
                          <h3 className="font-playfair text-base text-charcoal min-h-[3.2rem] line-clamp-2 leading-snug">
                            {product.name}
                          </h3>
                          <div className="flex justify-center items-center space-x-2 font-inter text-sm">
                            {hasSale ? (
                              <>
                                <span className="text-charcoal/40 line-through">${Number(product.price).toFixed(2)}</span>
                                <span className="text-charcoal font-semibold">${Number(product.sale_price).toFixed(2)}</span>
                              </>
                            ) : (
                              <span className="text-charcoal font-semibold">${Number(product.price).toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleQuickAdd(product, e)}
                        className="w-full mt-6 bg-charcoal text-white font-inter text-[10px] tracking-widest uppercase py-3.5 hover:bg-gold transition-colors duration-300 rounded-sm flex items-center justify-center space-x-2 cursor-pointer font-semibold"
                      >
                        <ShoppingBag size={12} />
                        <span>Add to Cart</span>
                      </button>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}

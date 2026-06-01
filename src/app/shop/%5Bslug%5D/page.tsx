'use strict';
'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Heart, Star, ShieldCheck, Check, ChevronRight } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';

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
    ingredients: 'Organic Chamomile Extract, Calendula Officinalis Flower Oil, Jojoba Seed Oil, Aloe Vera Juice, Sweet Almond Oil, Vegetable Glycerin, Tocopherol (Vitamin E).',
    benefits: ['Gently cleanses without stripping', 'Calms redness and dry irritation', 'Provides soft skin barrier nourishment'],
    directions: 'Apply a small amount to damp face. Massage gently in circular motions. Rinse thoroughly with warm water or wipe clean with a damp luxury cotton compress.',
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
    ingredients: 'Stabilized L-Ascorbic Acid (15%), Organic Rosehip Seed Oil, Sea Buckthorn Fruit Extract, Ferulic Acid, Hyaluronic Acid, Organic Sweet Orange Essential Oil.',
    benefits: ['Fades dark spots and hyperpigmentation', 'Protects against UV and pollution damage', 'Imparts a luxurious natural glow'],
    directions: 'Massage 3-4 drops into cleansed face, neck, and decollete every morning. Follow with moisturizer and sun protection.',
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
    ingredients: 'Cold-Pressed Rosehip Seed Oil, Neroli Flower Water, Shea Butter, Avocado Oil, Hyaluronic Acid, Coenzyme Q10, Neroli Essential Oil.',
    benefits: ['Locks in moisture for up to 24 hours', 'Restores protective skin lipid barrier', 'Improves skin suppleness and elasticity'],
    directions: 'Smooth over clean, dry face and neck in upward strokes morning and night. Best used after your treatment serum.',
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
    image_url: '/images/products/green-tea-mask.png',
    ingredients: 'Japanese Matcha Green Tea Extract, White Kaolin Clay, Organic Aloe Leaf Juice, Jojoba Esters, Green Tea Leaf Oil, Cucumber Extract.',
    benefits: ['Draws out micro-impurities from pores', 'Calms inflammation and redness', 'Fights free-radical environmental stress'],
    directions: 'Apply an even layer to clean skin, avoiding eye area. Leave on for 10-15 minutes. Rinse gently with warm water before clay hardens completely.',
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
    image_url: '/images/products/cleansing-milk.png', // Fallback or placeholder
    ingredients: 'Multi-Weight Hyaluronic Acid Complex, Provitamin B5 (Panthenol), Centella Asiatica (Cica) Extract, Hydrolized Collagen, Green Tea Extract.',
    benefits: ['Deeply plumps skin and fills fine lines', 'Reinforces natural moisture barriers', 'Improves skin elasticity and resilience'],
    directions: 'Apply 2-3 drops to damp face and neck morning and evening. Pat gently until absorbed.',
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
    image_url: '/images/products/rosehip-cream.png', // Fallback or placeholder
    ingredients: 'Signal Peptide Complex (5 types), Ceramide NP/AP/EOP, Plant Squalane, Niacinamide, Evening Primrose Oil, Hyaluronic Acid.',
    benefits: ['Visibly firms and lifts skin appearance', 'Replenishes lost skin ceramides', 'Reduces deep wrinkles and age spots'],
    directions: 'Warm a dime-sized amount between fingertips and pat onto face, neck, and chest in upward motions. Use morning and night.',
  }
];

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [product, setProduct] = useState<any>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'ingredients' | 'benefits' | 'directions'>('benefits');

  const addToCart = useSkincareStore((state) => state.addToCart);
  const toggleWishlist = useSkincareStore((state) => state.toggleWishlist);
  const isInWishlist = useSkincareStore((state) => state.isInWishlist);

  useEffect(() => {
    async function loadProduct() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/products?slug=${slug}`);
        if (!res.ok) {
          const localItem = fallbackProducts.find((p) => p.slug === slug);
          if (localItem) {
            setProduct({
              ...localItem,
              image_urls: localItem.image_url ? [localItem.image_url] : []
            });
            setActiveImage(localItem.image_url || '');
          } else {
            router.push('/shop');
          }
          return;
        }

        const data = await res.json();
        if (data.error || !data) {
          const localItem = fallbackProducts.find((p) => p.slug === slug);
          if (localItem) {
            setProduct({
              ...localItem,
              image_urls: localItem.image_url ? [localItem.image_url] : []
            });
            setActiveImage(localItem.image_url || '');
          } else {
            router.push('/shop');
          }
        } else {
          const mainImg = data.imageUrl || '/images/products/cleansing-milk.png';
          const urls = (data.imageUrls && data.imageUrls.length > 0) ? data.imageUrls : [mainImg];
          setProduct({
            ...data,
            image_url: mainImg,
            image_urls: urls,
            sale_price: data.salePrice || null,
            collection: data.collectionName || 'Standard'
          });
          setActiveImage(urls[0]);
        }
      } catch (err) {
        console.error('Load product error:', err);
        const localItem = fallbackProducts.find((p) => p.slug === slug);
        if (localItem) {
          setProduct({
            ...localItem,
            image_urls: localItem.image_url ? [localItem.image_url] : []
          });
          setActiveImage(localItem.image_url || '');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadProduct();
  }, [slug, router]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] text-charcoal/50 font-inter text-xs tracking-widest uppercase">
        <span>Retrieving Formula Details...</span>
      </div>
    );
  }

  if (!product) return null;

  const isFav = isInWishlist(product.id || product._id);
  const finalPrice = product.sale_price ? product.sale_price : product.price;

  const handleAddToCart = () => {
    addToCart({
      id: product.id || product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.sale_price,
      imageUrl: product.image_url,
      collection: product.collection
    }, quantity);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id || product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      salePrice: product.sale_price,
      imageUrl: product.image_url,
      collection: product.collection
    }, quantity);
    router.push('/checkout');
  };

  // Filter out the current product for related recommendations
  const relatedProducts = fallbackProducts
    .filter((p) => p.id !== (product.id || product._id) && p.category === product.category)
    .slice(0, 3);

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12 pt-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 font-inter text-[10px] tracking-widest uppercase text-charcoal/50">
        <Link href="/" className="hover:text-charcoal transition-colors">Home</Link>
        <ChevronRight size={10} />
        <Link href="/shop" className="hover:text-charcoal transition-colors">Shop</Link>
        <ChevronRight size={10} />
        <span className="text-charcoal/80 truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Main product display */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
        {/* Left Side: Images */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-cream border border-beige/40 rounded-sm aspect-[4/5] overflow-hidden relative shadow-xs">
            <img
              src={activeImage || product.image_url || '/images/products/cleansing-milk.png'}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-500"
            />
          </div>

          {/* Thumbnails */}
          {product.image_urls && product.image_urls.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto py-1">
              {product.image_urls.map((url: string, idx: number) => {
                const isActive = activeImage === url;
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(url)}
                    onMouseEnter={() => setActiveImage(url)}
                    className={`w-20 aspect-[4/5] rounded-xs overflow-hidden border bg-cream transition-all duration-300 relative cursor-pointer ${
                      isActive ? 'border-gold scale-103 shadow-3xs' : 'border-beige/50 hover:border-beige opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`${product.name} - View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Product Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="font-cormorant text-xs text-gold-dark tracking-widest uppercase font-semibold">
              {product.collection}
            </span>
            <h1 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-gold">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className="fill-gold" />
                ))}
                <span className="font-inter text-[10px] text-charcoal/50 ml-2">(4.9/5.0 - 24 Reviews)</span>
              </div>
              <span className="font-inter text-2xs text-charcoal/40">SKU: {product.sku || 'N/A'}</span>
            </div>
          </div>

          <div className="flex items-baseline space-x-3 font-inter text-xl">
            {product.sale_price ? (
              <>
                <span className="text-charcoal font-semibold">${Number(product.sale_price).toFixed(2)}</span>
                <span className="text-charcoal/40 line-through text-base">${Number(product.price).toFixed(2)}</span>
              </>
            ) : (
              <span className="text-charcoal font-semibold">${Number(product.price).toFixed(2)}</span>
            )}
          </div>

          <p className="font-inter text-xs text-charcoal/70 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity selector & Add to cart */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-beige/30">
            {/* Quantity */}
            <div className="flex items-center border border-beige rounded-sm bg-white overflow-hidden justify-between w-full sm:w-32 py-2 px-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="hover:text-gold text-charcoal/60 px-2 cursor-pointer"
              >
                -
              </button>
              <span className="font-inter text-xs font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="hover:text-gold text-charcoal/60 px-2 cursor-pointer"
              >
                +
              </button>
            </div>

            {/* Add to Cart button */}
            <button
              onClick={handleAddToCart}
              className="flex-grow bg-gold text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm flex items-center justify-center space-x-2 hover:bg-gold-dark transition-all duration-300 shadow-md cursor-pointer"
            >
              <ShoppingBag size={14} />
              <span>Add to Cart</span>
            </button>

            {/* Wishlist toggle */}
            <button
              onClick={() => toggleWishlist({ id: product.id || product._id, name: product.name, slug: product.slug, price: product.price, imageUrl: product.image_url })}
              className="border border-beige p-4 rounded-sm text-charcoal hover:border-charcoal hover:text-rose transition-colors cursor-pointer"
              title="Add to Wishlist"
            >
              <Heart size={16} fill={isFav ? '#E8D5D0' : 'none'} stroke={isFav ? '#E8D5D0' : 'currentColor'} />
            </button>
          </div>

          {/* Buy Now button */}
          <button
            onClick={handleBuyNow}
            className="w-full bg-charcoal text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm hover:bg-gold transition-colors duration-300 shadow-xs cursor-pointer"
          >
            Buy Now
          </button>

          {/* Extra tabs info (Ingredients, Benefits, Directions) */}
          <div className="pt-6 border-t border-beige/30 space-y-4">
            <div className="flex border-b border-beige/30">
              {['benefits', 'ingredients', 'directions'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`pb-2 pr-6 font-inter text-2xs tracking-widest uppercase font-semibold transition-colors ${
                    activeTab === tab ? 'text-gold-dark border-b-2 border-gold' : 'text-charcoal/50 hover:text-charcoal'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="font-inter text-xs text-charcoal/70 leading-relaxed min-h-[80px]">
              {activeTab === 'benefits' && (
                <ul className="space-y-2">
                  {product.benefits?.map((b: string, idx: number) => (
                    <li key={idx} className="flex items-start">
                      <Check size={14} className="text-gold mr-2 flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 'ingredients' && (
                <p>{product.ingredients || 'Organic botanical blends.'}</p>
              )}
              {activeTab === 'directions' && (
                <p>{product.directions || 'Apply to clean face.'}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8 pt-12 border-t border-beige/25">
          <h2 className="font-playfair text-2xl text-charcoal font-light text-center">Complete Your Ritual</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedProducts.map((p) => (
              <Link
                key={p.id}
                href={`/shop/${p.slug}`}
                className="bg-cream border border-beige/40 p-4 rounded-sm text-center space-y-3 group hover:shadow-xs transition-shadow"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-xs bg-white border border-beige/20 relative">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                </div>
                <p className="font-cormorant text-2xs text-gold-dark tracking-wider">{p.collection}</p>
                <h3 className="font-playfair text-sm text-charcoal leading-tight truncate px-2">{p.name}</h3>
                <span className="font-inter text-xs text-charcoal/70 font-semibold">${p.price.toFixed(2)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

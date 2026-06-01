const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl) {
  console.error('Error: DATABASE_URL is not defined in .env.local.');
  process.exit(1);
}

// Define inline schemas for seeding (avoid import compilation issues in script)
const ServiceSchema = new mongoose.Schema({
  category: String,
  name: String,
  slug: String,
  description: String,
  benefits: [String],
  durationMinutes: Number,
  price: Number,
  imageUrl: String,
  isActive: Boolean
});

const ProductSchema = new mongoose.Schema({
  category: String,
  name: String,
  slug: String,
  description: String,
  ingredients: String,
  benefits: [String],
  directions: String,
  price: Number,
  salePrice: Number,
  sku: String,
  isActive: Boolean,
  collectionName: String,
  imageUrl: String,
  quantity: Number,
  lowStockThreshold: Number
});

const ReviewSchema = new mongoose.Schema({
  rating: Number,
  comment: String,
  reviewerName: String,
  isApproved: Boolean,
  source: String,
  createdAt: { type: Date, default: Date.now }
});

const BeforeAfterSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  beforeImageUrl: String,
  afterImageUrl: String,
  treatmentDuration: String
});

const SettingsSchema = new mongoose.Schema({
  key: String,
  value: mongoose.Schema.Types.Mixed,
  updatedAt: { type: Date, default: Date.now }
});

const Service = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
const BeforeAfter = mongoose.models.BeforeAfter || mongoose.model('BeforeAfter', BeforeAfterSchema);
const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);

const servicesData = [
  {
    category: 'Facials',
    name: 'Custom Signature Facial',
    slug: 'custom-signature-facial',
    description: "Katrina's signature bespoke treatment. Custom blended to address hydration, congestion, and brightness, featuring a double cleanse, gentle exfoliation, massage, and targeted serum infusion.",
    benefits: ['Restores natural skin radiance', 'Tailored exactly to your skin needs', 'Deeply hydrates and relaxes'],
    durationMinutes: 60,
    price: 120.00,
    imageUrl: '/images/services/signature_facial.png',
    isActive: true
  },
  {
    category: 'Anti-Aging',
    name: 'Anti-Aging Collagen Boost Facial',
    slug: 'anti-aging-collagen-boost',
    description: 'Advanced cellular rejuvenation therapy using microcurrent and red light LED to stimulate collagen synthesis, reduce fine lines, and sculpt facial contours.',
    benefits: ['Stimulates collagen production', 'Visible lifting and contouring', 'Reduces appearance of fine lines and wrinkles'],
    durationMinutes: 75,
    price: 160.00,
    imageUrl: '/images/services/collagen_boost.png',
    isActive: true
  },
  {
    category: 'Acne Treatments',
    name: 'Acne Purifying Treatment',
    slug: 'acne-purifying-treatment',
    description: 'A clarifying facial utilizing high-frequency extraction, salicylic acid peel, and blue LED light therapy to target bacteria, clear blackheads, and soothe inflammation.',
    benefits: ['Deeply cleanses congested pores', 'Calms active redness and swelling', 'Helps prevent future breakout cycles'],
    durationMinutes: 60,
    price: 130.00,
    imageUrl: '/images/services/acne_purifying.png',
    isActive: true
  },
  {
    category: 'Customized Treatments',
    name: 'Luxury Microdermabrasion',
    slug: 'luxury-microdermabrasion',
    description: 'Physical exfoliation that buffs away dead skin cells to smooth texture, diminish hyperpigmentation, and enhance absorption of skincare active ingredients.',
    benefits: ['Smoothes rough skin texture', 'Diminishes dark spots and scars', 'Increases product absorption'],
    durationMinutes: 45,
    price: 95.00,
    imageUrl: '/images/services/microdermabrasion.png',
    isActive: true
  },
  {
    category: 'Skin Consultations',
    name: 'Comprehensive Skin Consultation',
    slug: 'comprehensive-skin-consultation',
    description: 'A detailed analysis of your skin type, concerns, and lifestyle, resulting in a personalized professional treatment map and a customized home skincare regimen.',
    benefits: ['Professional skin analysis', 'Personalized treatment outline', 'Targeted product recommendation list'],
    durationMinutes: 30,
    price: 50.00,
    imageUrl: '/images/services/skin_consultation.png',
    isActive: true
  }
];

const productsData = [
  {
    category: 'Cleansers',
    name: 'ES Naturals Chamomile Cleansing Milk',
    slug: 'es-naturals-chamomile-cleansing-milk',
    description: 'A velvety, organic cleansing milk infused with German Chamomile and Calendula extracts. Gently dissolves makeup, dirt, and impurities while comforting dry, sensitive, and inflamed skin barriers.',
    ingredients: 'Organic Chamomile Extract, Calendula Officinalis Flower Oil, Jojoba Seed Oil, Aloe Vera Juice, Sweet Almond Oil, Vegetable Glycerin, Tocopherol (Vitamin E).',
    benefits: ['Gently cleanses without stripping', 'Calms redness and dry irritation', 'Provides soft skin barrier nourishment'],
    directions: 'Apply a small amount to damp face. Massage gently in circular motions. Rinse thoroughly with warm water or wipe clean with a damp luxury cotton compress.',
    price: 32.00,
    salePrice: null,
    sku: 'ES-CHM-CLN-100',
    isActive: true,
    collectionName: 'ES Naturals Collection',
    imageUrl: '/images/products/cleansing-milk.png',
    quantity: 25,
    lowStockThreshold: 5
  },
  {
    category: 'Serums',
    name: 'ES Naturals Vitamin C Glow Serum',
    slug: 'es-naturals-vitamin-c-glow-serum',
    description: 'A stable, high-potency Vitamin C serum designed to defend against environmental stressors, boost collagen pathways, and unveil a remarkably brighter, more unified skin tone.',
    ingredients: 'Stabilized L-Ascorbic Acid (15%), Organic Rosehip Seed Oil, Sea Buckthorn Fruit Extract, Ferulic Acid, Hyaluronic Acid, Organic Sweet Orange Essential Oil.',
    benefits: ['Fades dark spots and hyperpigmentation', 'Protects against UV and pollution damage', 'Imparts a luxurious natural glow'],
    directions: 'Massage 3-4 drops into cleansed face, neck, and decollete every morning. Follow with moisturizer and sun protection.',
    price: 58.00,
    salePrice: null,
    sku: 'ES-VITC-GLW-30',
    isActive: true,
    collectionName: 'ES Naturals Collection',
    imageUrl: '/images/products/vitamin-c.png',
    quantity: 15,
    lowStockThreshold: 3
  },
  {
    category: 'Moisturizers',
    name: 'ES Naturals Rosehip Hydrating Cream',
    slug: 'es-naturals-rosehip-hydrating-cream',
    description: 'An ultra-nourishing, botanical face cream rich in cold-pressed Rosehip Seed Oil and Neroli flower water. Formulated to provide lasting cellular hydration and restore protective lipid balance.',
    ingredients: 'Cold-Pressed Rosehip Seed Oil, Neroli Flower Water, Shea Butter, Avocado Oil, Hyaluronic Acid, Coenzyme Q10, Neroli Essential Oil.',
    benefits: ['Locks in moisture for up to 24 hours', 'Restores protective skin lipid barrier', 'Improves skin suppleness and elasticity'],
    directions: 'Smooth over clean, dry face and neck in upward strokes morning and night. Best used after your treatment serum.',
    price: 45.00,
    salePrice: 39.99,
    sku: 'ES-RSH-HYD-50',
    isActive: true,
    collectionName: 'ES Naturals Collection',
    imageUrl: '/images/products/rosehip-cream.png',
    quantity: 30,
    lowStockThreshold: 5
  },
  {
    category: 'Masks',
    name: 'ES Naturals Soothing Green Tea Mask',
    slug: 'es-naturals-soothing-green-tea-mask',
    description: 'A calming, antioxidant-rich clay mask containing Japanese Matcha Green Tea and White Kaolin clay. Ideal for purifying pores, absorbing excess oils, and comforting stressed, tired skin.',
    ingredients: 'Japanese Matcha Green Tea Extract, White Kaolin Clay, Organic Aloe Leaf Juice, Jojoba Esters, Green Tea Leaf Oil, Cucumber Extract.',
    benefits: ['Draws out micro-impurities from pores', 'Calms inflammation and redness', 'Fights free-radical environmental stress'],
    directions: 'Apply an even layer to clean skin, avoiding eye area. Leave on for 10-15 minutes. Rinse gently with warm water before clay hardens completely.',
    price: 38.00,
    salePrice: null,
    sku: 'ES-GNT-MSK-60',
    isActive: true,
    collectionName: 'ES Naturals Collection',
    imageUrl: '/images/products/green-tea-mask.png',
    quantity: 20,
    lowStockThreshold: 4
  },
  {
    category: 'Serums',
    name: 'Epiphany Hydra-Boost Serum',
    slug: 'epiphany-hydra-boost-serum',
    description: 'A clinical-grade, multi-weight Hyaluronic Acid serum that floods the skin across multiple levels. Enhanced with Provitamin B5 (Panthenol) to plump fine lines and reinforce the skin barrier.',
    ingredients: 'Multi-Weight Hyaluronic Acid Complex, Provitamin B5 (Panthenol), Centella Asiatica (Cica) Extract, Hydrolized Collagen, Green Tea Extract.',
    benefits: ['Deeply plumps skin and fills fine lines', 'Reinforces natural moisture barriers', 'Improves skin elasticity and resilience'],
    directions: 'Apply 2-3 drops to damp face and neck morning and evening. Pat gently until absorbed.',
    price: 65.00,
    salePrice: null,
    sku: 'EPI-HYD-BST-30',
    isActive: true,
    collectionName: 'Standard',
    imageUrl: '/images/products/cleansing-milk.png',
    quantity: 40,
    lowStockThreshold: 5
  },
  {
    category: 'Moisturizers',
    name: 'Epiphany Ultra-Rich Peptide Moisturizer',
    slug: 'epiphany-ultra-rich-peptide-moisturizer',
    description: 'A high-end, nutrient-dense moisturizer combining five signal peptides, ceramides, and plant squalane. Specifically targeted to reverse volume loss and sagging skin in mature faces.',
    ingredients: 'Signal Peptide Complex (5 types), Ceramide NP/AP/EOP, Plant Squalane, Niacinamide, Evening Primrose Oil, Hyaluronic Acid.',
    benefits: ['Visibly firms and lifts skin appearance', 'Replenishes lost skin ceramides', 'Reduces deep wrinkles and age spots'],
    directions: 'Warm a dime-sized amount between fingertips and pat onto face, neck, and chest in upward motions. Use morning and night.',
    price: 78.00,
    salePrice: null,
    sku: 'EPI-PEP-MST-50',
    isActive: true,
    collectionName: 'Standard',
    imageUrl: '/images/products/rosehip-cream.png',
    quantity: 18,
    lowStockThreshold: 4
  }
];

const reviewsData = [
  {
    rating: 5,
    comment: 'Katrina is absolutely amazing! She analysed my skin thoroughly and recommended products that finally cleared my adult acne. Her clinic in Tarragona St is beautiful and peaceful.',
    reviewerName: 'Sarah Jenkins',
    isApproved: true,
    source: 'google'
  },
  {
    rating: 5,
    comment: 'The ES Naturals Rosehip Hydrating Cream is a miracle worker. My dry skin stays moisturized all day without feeling greasy. Best custom skincare platform in Pensacola!',
    reviewerName: 'Maria Rodriguez',
    isApproved: true,
    source: 'site'
  },
  {
    rating: 5,
    comment: 'I booked the Anti-Aging Collagen Boost Facial and my skin felt so lifted and plump. The whole experience feels incredibly luxurious and professional. Katrina is a master esthetician.',
    reviewerName: 'Elizabeth Thorne',
    isApproved: true,
    source: 'google'
  }
];

const galleryData = [
  {
    title: 'Acne Clearing Journey',
    description: 'Client struggled with persistent hormonal acne and congestion. A series of 4 Acne Purifying Treatments combined with a home regimen of Chamomile Cleansing Milk cleared congestion and restored calm.',
    category: 'Acne Treatment',
    beforeImageUrl: '/images/gallery/acne-before.png',
    afterImageUrl: '/images/gallery/acne-after.png',
    treatmentDuration: '4 Weeks'
  },
  {
    title: 'Anti-Aging Cellular Lift',
    description: 'Client wanted to improve sagging skin and depth of lines around eyes and mouth. Standard course of 3 Anti-Aging Collagen Boost Facials resulted in tighter contours and glowing skin texture.',
    category: 'Anti-Aging',
    beforeImageUrl: '/images/gallery/acne-before.png',
    afterImageUrl: '/images/gallery/acne-after.png',
    treatmentDuration: '6 Weeks'
  }
];

const settingsData = [
  {
    key: 'business_info',
    value: {
      name: 'Epiphany Skincare',
      owner: 'Katrina',
      address: '24 N Tarragona St, Pensacola, Florida',
      phone: '+1 850-637-2001',
      hours: {
        Monday: 'Closed',
        Tuesday: '9:00 AM - 6:00 PM',
        Wednesday: '9:00 AM - 6:00 PM',
        Thursday: '9:00 AM - 7:00 PM',
        Friday: '9:00 AM - 6:00 PM',
        Saturday: '9:00 AM - 4:00 PM',
        Sunday: 'Closed'
      }
    }
  },
  {
    key: 'stripe_settings',
    value: {
      currency: 'USD',
      shipping_cost: 5.00,
      free_shipping_threshold: 75.00,
      tax_rate: 0.075
    }
  }
];

async function seed() {
  console.log('Connecting to MongoDB locally at:', dbUrl);
  try {
    await mongoose.connect(dbUrl);
    console.log('Connected to MongoDB.');

    // Clear collections
    console.log('Clearing old collections...');
    await Service.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await BeforeAfter.deleteMany({});
    await Settings.deleteMany({});

    // Seed Services
    console.log('Seeding Services...');
    await Service.insertMany(servicesData);

    // Seed Products
    console.log('Seeding Products...');
    await Product.insertMany(productsData);

    // Seed Reviews
    console.log('Seeding Reviews...');
    await Review.insertMany(reviewsData);

    // Seed Gallery
    console.log('Seeding Before/After Gallery...');
    await BeforeAfter.insertMany(galleryData);

    // Seed Settings
    console.log('Seeding Website Settings...');
    await Settings.insertMany(settingsData);

    console.log('\x1b[32m%s\x1b[0m', '★ MongoDB seeding completed successfully! ★');
  } catch (err) {
    console.error('MongoDB seeding failed:', err);
  } finally {
    await mongoose.connection.close();
  }
}

seed();

-- Seed Service Categories
insert into public.service_categories (id, name, slug, description, display_order)
values
  ('11111111-1111-1111-1111-111111111111', 'Facials', 'facials', 'Rejuvenating and skin-specific facial treatments to restore natural glow.', 1),
  ('22222222-2222-2222-2222-222222222222', 'Anti-Aging', 'anti-aging', 'Advanced clinical treatments targeting fine lines, wrinkles, and elasticity.', 2),
  ('33333333-3333-3333-3333-333333333333', 'Acne Treatments', 'acne-treatments', 'Deep clarifying treatments designed to eliminate congestion and prevent breakouts.', 3),
  ('44444444-4444-4444-4444-444444444444', 'Customized Treatments', 'customized-treatments', 'Bespoke clinical therapies tailored for your specific skin conditions.', 4),
  ('55555555-5555-5555-5555-555555555555', 'Skin Consultations', 'skin-consultations', 'One-on-one professional skin analysis and customized home-care planning.', 5)
on conflict (id) do nothing;

-- Seed Services
insert into public.services (id, category_id, name, slug, description, benefits, duration_minutes, price, image_url, is_active)
values
  (
    '01010101-0101-0101-0101-010101010101', 
    '11111111-1111-1111-1111-111111111111',
    'Custom Signature Facial', 
    'custom-signature-facial', 
    'Katrina''s signature bespoke treatment. Custom blended to address hydration, congestion, and brightness, featuring a double cleanse, gentle exfoliation, massage, and targeted serum infusion.', 
    array['Restores natural skin radiance', 'Tailored exactly to your skin needs', 'Deeply hydrates and relaxes'], 
    60, 
    120.00, 
    '/images/services/signature-facial.png', 
    true
  ),
  (
    '02020202-0202-0202-0202-020202020202', 
    '22222222-2222-2222-2222-222222222222',
    'Anti-Aging Collagen Boost Facial', 
    'anti-aging-collagen-boost', 
    'Advanced cellular rejuvenation therapy using microcurrent and red light LED to stimulate collagen synthesis, reduce fine lines, and sculpt facial contours.', 
    array['Stimulates collagen production', 'Visible lifting and contouring', 'Reduces appearance of fine lines and wrinkles'], 
    75, 
    160.00, 
    '/images/services/anti-aging-facial.jpg', 
    true
  ),
  (
    '03030303-0303-0303-0303-030303030303', 
    '33333333-3333-3333-3333-333333333333',
    'Acne Purifying Treatment', 
    'acne-purifying-treatment', 
    'A clarifying facial utilizing high-frequency extraction, salicylic acid peel, and blue LED light therapy to target bacteria, clear blackheads, and soothe inflammation.', 
    array['Deeply cleanses congested pores', 'Calms active redness and swelling', 'Helps prevent future breakout cycles'], 
    60, 
    130.00, 
    '/images/services/acne-facial.jpg', 
    true
  ),
  (
    '04040404-0404-0404-0404-040404040404', 
    '44444444-4444-4444-4444-444444444444',
    'Luxury Microdermabrasion', 
    'luxury-microdermabrasion', 
    'Physical exfoliation that buffs away dead skin cells to smooth texture, diminish hyperpigmentation, and enhance absorption of skincare active ingredients.', 
    array['Smoothes rough skin texture', 'Diminishes dark spots and scars', 'Increases product absorption'], 
    45, 
    95.00, 
    '/images/services/microdermabrasion.jpg', 
    true
  ),
  (
    '05050505-0505-0505-0505-050505050505', 
    '55555555-5555-5555-5555-555555555555',
    'Comprehensive Skin Consultation', 
    'comprehensive-skin-consultation', 
    'A detailed analysis of your skin type, concerns, and lifestyle, resulting in a personalized professional treatment map and a customized home skincare regimen.', 
    array['Professional skin analysis', 'Personalized treatment outline', 'Targeted product recommendation list'], 
    30, 
    50.00, 
    '/images/services/consultation.jpg', 
    true
  )
on conflict (id) do nothing;

-- Seed Product Categories
insert into public.categories (id, name, slug, description, display_order)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Cleansers', 'cleansers', 'Gentle, pH-balanced cleansing options to purify the skin.', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Serums', 'serums', 'Potent targeted serums rich in active ingredients.', 2),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Moisturizers', 'moisturizers', 'Nourishing creams and oils to protect the skin barrier.', 3),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Masks', 'masks', 'Specialized intensive treatments for deep skin restoration.', 4),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'ES Naturals Collection', 'es-naturals-collection', 'Organic, plant-based luxury skincare from the ES Naturals legacy brand.', 5)
on conflict (id) do nothing;

-- Seed Products
insert into public.products (id, category_id, name, slug, description, ingredients, benefits, directions, price, sale_price, sku, is_active, collection)
values
  (
    '99999999-9999-9999-9999-999999999991',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    'ES Naturals Chamomile Cleansing Milk',
    'es-naturals-chamomile-cleansing-milk',
    'A velvety, organic cleansing milk infused with German Chamomile and Calendula extracts. Gently dissolves makeup, dirt, and impurities while comforting dry, sensitive, and inflamed skin barriers.',
    'Organic Chamomile Extract, Calendula Officinalis Flower Oil, Jojoba Seed Oil, Aloe Vera Juice, Sweet Almond Oil, Vegetable Glycerin, Tocopherol (Vitamin E).',
    array['Gently cleanses without stripping', 'Calms redness and dry irritation', 'Provides soft skin barrier nourishment'],
    'Apply a small amount to damp face. Massage gently in circular motions. Rinse thoroughly with warm water or wipe clean with a damp luxury cotton compress.',
    32.00,
    null,
    'ES-CHM-CLN-100',
    true,
    'ES Naturals Collection'
  ),
  (
    '99999999-9999-9999-9999-999999999992',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    'ES Naturals Vitamin C Glow Serum',
    'es-naturals-vitamin-c-glow-serum',
    'A stable, high-potency Vitamin C serum designed to defend against environmental stressors, boost collagen pathways, and unveil a remarkably brighter, more unified skin tone.',
    'Stabilized L-Ascorbic Acid (15%), Organic Rosehip Seed Oil, Sea Buckthorn Fruit Extract, Ferulic Acid, Hyaluronic Acid, Organic Sweet Orange Essential Oil.',
    array['Fades dark spots and hyperpigmentation', 'Protects against UV and pollution damage', 'Imparts a luxurious natural glow'],
    'Massage 3-4 drops into cleansed face, neck, and decollete every morning. Follow with moisturizer and sun protection.',
    58.00,
    null,
    'ES-VITC-GLW-30',
    true,
    'ES Naturals Collection'
  ),
  (
    '99999999-9999-9999-9999-999999999993',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    'ES Naturals Rosehip Hydrating Cream',
    'es-naturals-rosehip-hydrating-cream',
    'An ultra-nourishing, botanical face cream rich in cold-pressed Rosehip Seed Oil and Neroli flower water. Formulated to provide lasting cellular hydration and restore protective lipid balance.',
    'Cold-Pressed Rosehip Seed Oil, Neroli Flower Water, Shea Butter, Avocado Oil, Hyaluronic Acid, Coenzyme Q10, Neroli Essential Oil.',
    array['Locks in moisture for up to 24 hours', 'Restores protective skin lipid barrier', 'Improves skin suppleness and elasticity'],
    'Smooth over clean, dry face and neck in upward strokes morning and night. Best used after your treatment serum.',
    45.00,
    39.99,
    'ES-RSH-HYD-50',
    true,
    'ES Naturals Collection'
  ),
  (
    '99999999-9999-9999-9999-999999999994',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    'ES Naturals Soothing Green Tea Mask',
    'es-naturals-soothing-green-tea-mask',
    'A calming, antioxidant-rich clay mask containing Japanese Matcha Green Tea and White Kaolin clay. Ideal for purifying pores, absorbing excess oils, and comforting stressed, tired skin.',
    'Japanese Matcha Green Tea Extract, White Kaolin Clay, Organic Aloe Leaf Juice, Jojoba Esters, Green Tea Leaf Oil, Cucumber Extract.',
    array['Draws out micro-impurities from pores', 'Calms inflammation and redness', 'Fights free-radical environmental stress'],
    'Apply an even layer to clean skin, avoiding eye area. Leave on for 10-15 minutes. Rinse gently with warm water before clay hardens completely.',
    38.00,
    null,
    'ES-GNT-MSK-60',
    true,
    'ES Naturals Collection'
  ),
  (
    '99999999-9999-9999-9999-999999999995',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    'Epiphany Hydra-Boost Serum',
    'epiphany-hydra-boost-serum',
    'A clinical-grade, multi-weight Hyaluronic Acid serum that floods the skin across multiple levels. Enhanced with Provitamin B5 (Panthenol) to plump fine lines and reinforce the skin barrier.',
    'Multi-Weight Hyaluronic Acid Complex, Provitamin B5 (Panthenol), Centella Asiatica (Cica) Extract, Hydrolized Collagen, Green Tea Extract.',
    array['Deeply plumps skin and fills fine lines', 'Reinforces natural moisture barriers', 'Improves skin elasticity and resilience'],
    'Apply 2-3 drops to damp face and neck morning and evening. Pat gently until absorbed.',
    65.00,
    null,
    'EPI-HYD-BST-30',
    true,
    'Standard'
  ),
  (
    '99999999-9999-9999-9999-999999999996',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Epiphany Ultra-Rich Peptide Moisturizer',
    'epiphany-ultra-rich-peptide-moisturizer',
    'A high-end, nutrient-dense moisturizer combining five signal peptides, ceramides, and plant squalane. Specifically targeted to reverse volume loss and sagging skin in mature faces.',
    'Signal Peptide Complex (5 types), Ceramide NP/AP/EOP, Plant Squalane, Niacinamide, Evening Primrose Oil, Hyaluronic Acid.',
    array['Visibly firms and lifts skin appearance', 'Replenishes lost skin ceramides', 'Reduces deep wrinkles and age spots'],
    'Warm a dime-sized amount between fingertips and pat onto face, neck, and chest in upward motions. Use morning and night.',
    78.00,
    null,
    'EPI-PEP-MST-50',
    true,
    'Standard'
  )
on conflict (id) do nothing;

-- Populate Product Images
insert into public.product_images (product_id, image_url, is_primary, display_order)
values
  ('99999999-9999-9999-9999-999999999991', '/images/products/cleansing-milk.png', true, 1),
  ('99999999-9999-9999-9999-999999999992', '/images/products/vitamin-c.png', true, 1),
  ('99999999-9999-9999-9999-999999999993', '/images/products/rosehip-cream.png', true, 1),
  ('99999999-9999-9999-9999-999999999994', '/images/products/green-tea-mask.jpg', true, 1),
  ('99999999-9999-9999-9999-999999999995', '/images/products/hydra-boost.jpg', true, 1),
  ('99999999-9999-9999-9999-999999999996', '/images/products/peptide-moisturizer.jpg', true, 1)
on conflict do nothing;

-- Initialize Inventory quantities
insert into public.inventory (product_id, quantity, low_stock_threshold)
values
  ('99999999-9999-9999-9999-999999999991', 25, 5),
  ('99999999-9999-9999-9999-999999999992', 15, 3),
  ('99999999-9999-9999-9999-999999999993', 30, 5),
  ('99999999-9999-9999-9999-999999999994', 20, 4),
  ('99999999-9999-9999-9999-999999999995', 40, 5),
  ('99999999-9999-9999-9999-999999999996', 18, 4)
on conflict (product_id) do update set quantity = excluded.quantity;

-- Seed Before/After Gallery
insert into public.before_after_gallery (id, title, description, category, before_image_url, after_image_url, treatment_duration, services_used)
values
  (
    'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f1',
    'Acne Clearing Journey',
    'Client struggled with persistent hormonal acne and congestion. A series of 4 Acne Purifying Treatments combined with a home regimen of Chamomile Cleansing Milk cleared congestion and restored calm.',
    'Acne Treatment',
    '/images/gallery/acne-before.png',
    '/images/gallery/acne-after.png',
    '4 Weeks',
    array['03030303-0303-0303-0303-030303030303'::uuid]
  ),
  (
    'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f2',
    'Anti-Aging Cellular Lift',
    'Client wanted to improve sagging skin and depth of lines around eyes and mouth. Standard course of 3 Anti-Aging Collagen Boost Facials resulted in tighter contours and glowing skin texture.',
    'Anti-Aging',
    '/images/gallery/aging-before.jpg',
    '/images/gallery/aging-after.jpg',
    '6 Weeks',
    array['02020202-0202-0202-0202-020202020202'::uuid]
  )
on conflict (id) do nothing;

-- Seed Customer Reviews & Testimonials
insert into public.reviews (id, rating, comment, reviewer_name, is_approved, source)
values
  (
    'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d1',
    5,
    'Katrina is absolutely amazing! She analysed my skin thoroughly and recommended products that finally cleared my adult acne. Her clinic in Tarragona St is beautiful and peaceful.',
    'Sarah Jenkins',
    true,
    'google'
  ),
  (
    'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d2',
    5,
    'The ES Naturals Rosehip Hydrating Cream is a miracle worker. My dry skin stays moisturized all day without feeling greasy. Best custom skincare platform in Pensacola!',
    'Maria Rodriguez',
    true,
    'site'
  ),
  (
    'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d3',
    5,
    'I booked the Anti-Aging Collagen Boost Facial and my skin felt so lifted and plump. The whole experience feels incredibly luxurious and professional. Katrina is a master esthetician.',
    'Elizabeth Thorne',
    true,
    'google'
  )
on conflict (id) do nothing;

-- Seed Website Settings
insert into public.website_settings (key, value)
values
  (
    'business_info',
    '{
      "name": "Epiphany Skincare",
      "owner": "Katrina",
      "address": "24 N Tarragona St, Pensacola, Florida",
      "phone": "+1 850-637-2001",
      "hours": {
        "Monday": "Closed",
        "Tuesday": "9:00 AM - 6:00 PM",
        "Wednesday": "9:00 AM - 6:00 PM",
        "Thursday": "9:00 AM - 7:00 PM",
        "Friday": "9:00 AM - 6:00 PM",
        "Saturday": "9:00 AM - 4:00 PM",
        "Sunday": "Closed"
      }
    }'::jsonb
  ),
  (
    'stripe_settings',
    '{
      "currency": "USD",
      "shipping_cost": 5.00,
      "free_shipping_threshold": 75.00,
      "tax_rate": 0.075
    }'::jsonb
  )
on conflict (key) do update set value = excluded.value;

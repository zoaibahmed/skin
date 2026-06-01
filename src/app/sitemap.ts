import { MetadataRoute } from 'next';
import { connectToDatabase } from '@/lib/db';
import { Product } from '@/lib/models';

// Static products slug fallbacks for sitemap in case database is offline during build
const fallbackSlugs = [
  'es-naturals-chamomile-cleansing-milk',
  'es-naturals-vitamin-c-glow-serum',
  'es-naturals-rosehip-hydrating-cream',
  'es-naturals-soothing-green-tea-mask',
  'epiphany-hydra-boost-serum',
  'epiphany-ultra-rich-peptide-moisturizer'
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://epiphanyskincare.com';

  // Base routes
  const staticRoutes = [
    '',
    '/about',
    '/services',
    '/shop',
    '/before-after',
    '/reviews',
    '/contact',
    '/booking',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Dynamic Product routes
  let productSlugs = fallbackSlugs;
  try {
    await connectToDatabase();
    const data = await Product.find({ isActive: true }).select('slug').lean();
    
    if (data && data.length > 0) {
      productSlugs = data.map((p: any) => p.slug);
    }
  } catch (err) {
    console.error('Sitemap generator error querying products:', err);
  }

  const productRoutes = productSlugs.map((slug) => ({
    url: `${baseUrl}/shop/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...productRoutes];
}

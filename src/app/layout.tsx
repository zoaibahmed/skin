import type { Metadata } from 'next';
import { Playfair_Display, Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Providers from '@/components/providers';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair-display',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Epiphany Skincare | Pensacola Luxury Skincare & Facials by Katrina',
  description: 'Epiphany Skincare combines high-end custom facials, clinical anti-aging therapies, and the ES Naturals organic skincare collection. Visit Katrina in Pensacola, FL.',
  keywords: ['Pensacola Esthetician', 'Pensacola Facial Treatments', 'Luxury Skincare Pensacola', 'Acne Treatment Pensacola', 'Anti Aging Facial Pensacola', 'Natural Skincare Pensacola'],
  openGraph: {
    title: 'Epiphany Skincare | Pensacola Luxury Esthetician',
    description: 'Bespoke skin solutions and the organic ES Naturals collection in Pensacola, FL.',
    url: 'https://epiphanyskincare.com',
    siteName: 'Epiphany Skincare',
    images: [
      {
        url: '/images/brand/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Epiphany Skincare Sanctuary',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-charcoal font-sans selection:bg-rose/40 selection:text-charcoal">
        <Providers>
          <Navbar />
          <main className="flex-grow pt-24 md:pt-28">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

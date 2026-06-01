'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Heart, User, Menu, X, Sparkles } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const cart = useSkincareStore((state) => state.cart);
  const wishlist = useSkincareStore((state) => state.wishlist);
  const user = useSkincareStore((state) => state.user);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Shop', path: '/shop' },
    { name: 'Before & After', path: '/before-after' },
    { name: 'Reviews', path: '/reviews' },
    { name: 'Contact', path: '/contact' },
  ];

  // Mobile menu staggered animation config
  const menuContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15
      }
    }
  };

  const menuItemVariants = {
    hidden: { opacity: 0, x: 20, filter: 'blur(4px)' },
    show: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { type: 'spring' as const, stiffness: 100, damping: 15 } }
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-45 flex flex-col transition-all duration-500">
        {/* Top Announcement Bar inside header */}
        <AnimatePresence>
          {!isScrolled && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="w-full bg-[#1F2020] text-[#FAF6F0] font-inter text-[9px] sm:text-[10px] tracking-[0.25em] uppercase py-2 px-6 flex justify-center items-center space-x-2 select-none border-b border-[#FAF6F0]/5"
            >
              <Sparkles size={10} className="text-gold animate-pulse" />
              <span>Complimentary custom skin analysis with any facial ritual. Code: GLOW15</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Navbar container */}
        <div
          className={`w-full transition-all duration-500 ${
            isScrolled
              ? 'bg-ivory/95 backdrop-blur-lg shadow-xs py-4 border-b border-beige/45'
              : 'bg-transparent py-5'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
            {/* Logo */}
            <Link href="/" className="group flex flex-col items-center">
              <span className="font-playfair text-2xl md:text-3xl tracking-[0.22em] uppercase text-charcoal group-hover:text-gold transition-colors duration-700 font-light">
                Epiphany
              </span>
              <span className="font-cormorant text-xs md:text-sm tracking-[0.45em] uppercase text-charcoal/70 -mt-1 group-hover:text-charcoal transition-colors duration-700">
                Skincare
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              {/* Home */}
              <Link
                href="/"
                className={`font-inter text-[11px] tracking-[0.18em] uppercase transition-all duration-300 py-2 relative flex items-center justify-center group ${
                  pathname === '/' ? 'text-gold-dark font-semibold' : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                <span className="relative py-0.5 inline-block mr-[-0.18em]">
                  Home
                  <span className={`absolute bottom-0 h-[1px] bg-gold transition-all duration-300 ${
                    pathname === '/'
                      ? 'w-[calc(100%-0.18em)] left-0'
                      : 'w-0 left-[calc(50%-0.09em)] group-hover:w-[calc(100%-0.18em)] group-hover:left-0'
                  }`} />
                </span>
              </Link>

              {/* About */}
              <Link
                href="/about"
                className={`font-inter text-[11px] tracking-[0.18em] uppercase transition-all duration-300 py-2 relative flex items-center justify-center group ${
                  pathname === '/about' ? 'text-gold-dark font-semibold' : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                <span className="relative py-0.5 inline-block mr-[-0.18em]">
                  About
                  <span className={`absolute bottom-0 h-[1px] bg-gold transition-all duration-300 ${
                    pathname === '/about'
                      ? 'w-[calc(100%-0.18em)] left-0'
                      : 'w-0 left-[calc(50%-0.09em)] group-hover:w-[calc(100%-0.18em)] group-hover:left-0'
                  }`} />
                </span>
              </Link>

              {/* Services */}
              <Link
                href="/services"
                className={`font-inter text-[11px] tracking-[0.18em] uppercase transition-all duration-300 py-2 relative flex items-center justify-center group ${
                  pathname === '/services' ? 'text-gold-dark font-semibold' : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                <span className="relative py-0.5 inline-block mr-[-0.18em]">
                  Services
                  <span className={`absolute bottom-0 h-[1px] bg-gold transition-all duration-300 ${
                    pathname === '/services'
                      ? 'w-[calc(100%-0.18em)] left-0'
                      : 'w-0 left-[calc(50%-0.09em)] group-hover:w-[calc(100%-0.18em)] group-hover:left-0'
                  }`} />
                </span>
              </Link>

              {/* Dropdown for Shop, Before & After, Reviews */}
              <div className="relative group py-2">
                <button
                  className={`font-inter text-[11px] tracking-[0.18em] uppercase transition-all duration-300 flex items-center cursor-pointer ${
                    ['/shop', '/before-after', '/reviews'].some(p => pathname.startsWith(p))
                      ? 'text-gold-dark font-semibold'
                      : 'text-charcoal/80 hover:text-charcoal'
                  }`}
                >
                  <span className="relative py-0.5 inline-block mr-[0.2em] uppercase">Shop & Explore</span>
                  <span className="text-[7px] text-charcoal/50 group-hover:text-charcoal transition-colors ml-0.5 mt-0.5">&#9660;</span>
                </button>

                {/* Dropdown Menu card */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 bg-cream/95 backdrop-blur-lg border border-beige/40 rounded-sm shadow-md py-2.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none group-hover:pointer-events-auto z-50">
                  <div className="absolute top-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-cream/95 border-t border-l border-beige/40 rotate-45" />
                  
                  <Link
                    href="/shop"
                    className={`block px-5 py-2 font-inter text-[10px] tracking-[0.15em] uppercase hover:bg-beige/20 hover:text-gold-dark transition-all ${
                      pathname === '/shop' ? 'text-gold-dark font-semibold border-l-2 border-gold' : 'text-charcoal/70'
                    }`}
                  >
                    Shop Rituals
                  </Link>
                  <Link
                    href="/before-after"
                    className={`block px-5 py-2 font-inter text-[10px] tracking-[0.15em] uppercase hover:bg-beige/20 hover:text-gold-dark transition-all ${
                      pathname === '/before-after' ? 'text-gold-dark font-semibold border-l-2 border-gold' : 'text-charcoal/70'
                    }`}
                  >
                    Before & After
                  </Link>
                  <Link
                    href="/reviews"
                    className={`block px-5 py-2 font-inter text-[10px] tracking-[0.15em] uppercase hover:bg-beige/20 hover:text-gold-dark transition-all ${
                      pathname === '/reviews' ? 'text-gold-dark font-semibold border-l-2 border-gold' : 'text-charcoal/70'
                    }`}
                  >
                    Client Reviews
                  </Link>
                </div>
              </div>

              {/* Contact */}
              <Link
                href="/contact"
                className={`font-inter text-[11px] tracking-[0.18em] uppercase transition-all duration-300 py-2 relative flex items-center justify-center group ${
                  pathname === '/contact' ? 'text-gold-dark font-semibold' : 'text-charcoal/80 hover:text-charcoal'
                }`}
              >
                <span className="relative py-0.5 inline-block mr-[-0.18em]">
                  Contact
                  <span className={`absolute bottom-0 h-[1px] bg-gold transition-all duration-300 ${
                    pathname === '/contact'
                      ? 'w-[calc(100%-0.18em)] left-0'
                      : 'w-0 left-[calc(50%-0.09em)] group-hover:w-[calc(100%-0.18em)] group-hover:left-0'
                  }`} />
                </span>
              </Link>
            </nav>

            {/* Desktop Action Icons */}
            <div className="hidden lg:flex items-center space-x-6">
              <Link
                href="/account"
                className="text-charcoal/80 hover:text-gold-dark hover:scale-105 transition-all relative p-1"
                title="My Account"
              >
                <User size={18} strokeWidth={1.2} />
                {user && <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-emerald-500 rounded-full" />}
              </Link>
              
              <Link
                href="/account"
                className="text-charcoal/80 hover:text-gold-dark hover:scale-105 transition-all relative p-1"
                title="Wishlist"
              >
                <Heart size={18} strokeWidth={1.2} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose text-charcoal font-inter text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setIsCartOpen(true)}
                className="text-charcoal/80 hover:text-gold-dark hover:scale-105 transition-all relative p-1 cursor-pointer"
                title="Shopping Cart"
              >
                <ShoppingBag size={18} strokeWidth={1.2} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-white font-inter text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>

              <Link
                href="/booking"
                className="border border-gold text-charcoal hover:bg-gold hover:text-white font-inter text-[10px] tracking-[0.2em] uppercase px-5 py-3 transition-all duration-500 rounded-sm font-semibold"
              >
                Book Now
              </Link>
            </div>

            {/* Mobile Menu Buttons */}
            <div className="lg:hidden flex items-center space-x-4">
              <button
                onClick={() => setIsCartOpen(true)}
                className="text-charcoal relative p-1 cursor-pointer"
              >
                <ShoppingBag size={18} strokeWidth={1.2} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-white font-inter text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-charcoal focus:outline-none p-1 cursor-pointer"
              >
                {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 180 }}
              className="fixed inset-0 bg-ivory z-50 flex flex-col justify-between p-8 lg:hidden"
            >
              <div className="flex justify-between items-center">
                <Link href="/" className="flex flex-col" onClick={() => setIsMobileMenuOpen(false)}>
                  <span className="font-playfair text-xl tracking-[0.2em] uppercase text-charcoal">
                    Epiphany
                  </span>
                  <span className="font-cormorant text-2xs tracking-[0.4em] uppercase text-charcoal/70 -mt-1">
                    Skincare
                  </span>
                </Link>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-charcoal cursor-pointer p-1">
                  <X size={22} />
                </button>
              </div>

              {/* Staggered Links */}
              <motion.nav
                variants={menuContainerVariants}
                initial="hidden"
                animate="show"
                className="flex flex-col space-y-6 my-auto text-center"
              >
                {navLinks.map((link) => {
                  const isActive = pathname === link.path;
                  return (
                    <motion.div variants={menuItemVariants} key={link.name}>
                      <Link
                        href={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`font-playfair text-2xl tracking-wider transition-colors ${
                          isActive ? 'text-gold-dark font-medium' : 'text-charcoal/80 hover:text-gold-dark'
                        }`}
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.nav>

              <div className="flex flex-col space-y-4">
                <Link
                  href="/booking"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center bg-gold text-white font-inter text-xs tracking-[0.2em] uppercase py-4 rounded-sm font-semibold shadow-md"
                >
                  Book Appointment
                </Link>
                <div className="flex justify-center space-x-8 py-4 border-t border-beige/40">
                  <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} className="text-charcoal flex items-center space-x-2">
                    <User size={16} />
                    <span className="font-inter text-[10px] tracking-wider uppercase">Account</span>
                  </Link>
                  <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} className="text-charcoal flex items-center space-x-2">
                    <Heart size={16} />
                    <span className="font-inter text-[10px] tracking-wider uppercase">Wishlist</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

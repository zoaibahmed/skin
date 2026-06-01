'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSkincareStore } from '@/lib/store';
import { User, ShoppingBag, Calendar, Heart, MapPin, KeyRound, Sparkles, MessageSquare } from 'lucide-react';
import ChatBox from '@/app/components/ChatBox';

export default function AccountPage() {
  const { user, setUser, wishlist, toggleWishlist } = useSkincareStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'bookings' | 'wishlist' | 'addresses' | 'chat'>('profile');
  const [selectedChatApptId, setSelectedChatApptId] = useState<string>('');

  // Supabase Auth and Database states
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loadingDb, setLoadingDb] = useState(false);

  // Authentication states (for non-logged in state)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Fetch user data from database when user changes
  useEffect(() => {
    async function fetchUserData() {
      if (!user) return;
      setLoadingDb(true);

      try {
        const res = await fetch(`/api/account?userId=${user.id}`);
        if (!res.ok) {
          throw new Error('Failed to fetch user data');
        }
        const data = await res.json();
        if (data.error) {
          throw new Error(data.error);
        }

        // Map orders: MongoDB orders use _id, let's map _id to id, created_at, status, total
        const mappedOrders = (data.orders || []).map((o: any) => ({
          id: o._id || o.id,
          status: o.status,
          total: o.total,
          created_at: o.createdAt || o.created_at
        }));
        setOrders(mappedOrders);

        // Map bookings (appointments): MongoDB schema maps serviceId to services object
        const mappedBookings = (data.appointments || []).map((b: any) => ({
          id: b._id || b.id,
          status: b.status,
          appointment_date: b.appointmentDate || b.appointment_date,
          appointment_time: b.appointmentTime || b.appointment_time,
          services: {
            name: b.serviceId?.name || b.serviceName || 'Custom Service',
            duration_minutes: b.serviceId?.durationMinutes || 60,
            price: b.serviceId?.price || 120.00
          }
        }));
        setBookings(mappedBookings);
        if (mappedBookings.length > 0) {
          setSelectedChatApptId((prev) => prev || mappedBookings[0].id);
        }

        // Map addresses from user profile
        const profileAddresses = data.profile?.addresses || [];
        const mappedAddresses = profileAddresses.map((a: any) => ({
          id: a._id || a.id,
          first_name: a.firstName || a.first_name,
          last_name: a.lastName || a.last_name,
          line1: a.line1,
          line2: a.line2,
          city: a.city,
          state: a.state,
          postal_code: a.postalCode || a.postal_code,
          phone: a.phone
        }));
        setAddresses(mappedAddresses);
      } catch (err) {
        console.error('Error loading account data:', err);
      } finally {
        setLoadingDb(false);
      }
    }

    fetchUserData();
  }, [user]);

  // Demo shortcut login helper
  const triggerDemoLogin = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setUser({
        id: '000000000000000000000000',
        email: 'katrina@epiphanyskincare.com',
        firstName: 'Katrina',
        lastName: 'Esthetician',
        role: 'admin',
        phone: '+1 850-637-2001'
      });
    } else {
      setUser({
        id: '111111111111111111111111',
        email: 'sarah.jenkins@gmail.com',
        firstName: 'Sarah',
        lastName: 'Jenkins',
        role: 'customer',
        phone: '+1 850-222-3333'
      });
    }
  };

  const handleLogout = () => {
    setUser(null);
    setOrders([]);
    setBookings([]);
    setAddresses([]);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const res = await fetch('/api/account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: authMode,
          email,
          password,
          firstName,
          lastName,
          phone
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Authentication failed');
      }

      const userData = await res.json();
      if (userData.error) {
        throw new Error(userData.error);
      }

      setUser({
        id: userData._id || userData.id,
        email: userData.email,
        firstName: userData.firstName || 'Customer',
        lastName: userData.lastName || 'Member',
        role: userData.role || 'customer',
        phone: userData.phone || ''
      });
    } catch (err: any) {
      console.error('Auth error:', err);
      setAuthError(err.message || 'Authorization failed. Check credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Render Login/Register form if user is not authenticated
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-16 space-y-8">
        <div className="text-center space-y-2">
          <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
            Member Area
          </span>
          <h1 className="font-playfair text-3xl text-charcoal font-light">
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="font-cormorant text-sm text-charcoal/60">
            {authMode === 'login' ? 'Sign in to view orders & book rituals.' : 'Register to unlock luxury loyalty points.'}
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="bg-cream border border-beige/40 p-6 md:p-8 rounded-sm space-y-4 shadow-xs">
          {authMode === 'register' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
            />
          </div>

          {authMode === 'register' && (
            <div className="space-y-1">
              <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 850-000-0000"
                className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
              />
            </div>
          )}

          {authError && <p className="font-inter text-2xs text-rose-600 font-semibold">{authError}</p>}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-3.5 rounded-sm hover:bg-gold-dark transition-colors flex items-center justify-center cursor-pointer"
          >
            {authLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>{authMode === 'login' ? 'Login' : 'Register'}</span>
            )}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="font-inter text-2xs text-charcoal/50 hover:text-charcoal hover:underline transition-colors"
            >
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </form>

        {/* Developer Sandbox Login triggers */}
        <div className="bg-cream/40 border border-dashed border-beige/80 p-6 rounded-sm space-y-4 text-center">
          <div className="flex justify-center items-center space-x-1.5 font-inter text-3xs tracking-wider uppercase text-gold-dark font-bold">
            <Sparkles size={12} />
            <span>Developer Sandbox shortcuts</span>
          </div>
          <p className="font-inter text-2xs text-charcoal/50 leading-relaxed max-w-xs mx-auto">
            Simulate a client profile or access the admin panel immediately without manual account registrations.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => triggerDemoLogin('customer')}
              className="bg-white border border-beige text-charcoal font-inter text-3xs tracking-widest uppercase px-4 py-2.5 hover:bg-beige/10 transition-colors rounded-sm cursor-pointer"
            >
              Simulate Customer
            </button>
            <button
              onClick={() => triggerDemoLogin('admin')}
              className="bg-charcoal text-white font-inter text-3xs tracking-widest uppercase px-4 py-2.5 hover:bg-gold transition-colors rounded-sm cursor-pointer"
            >
              Simulate Katrina (Admin)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-10">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-beige/40 pb-6">
        <div>
          <span className="font-cormorant text-xs text-gold-dark tracking-widest uppercase font-semibold">
            Member Area
          </span>
          <h1 className="font-playfair text-3xl text-charcoal font-light">
            Hello, {user.firstName}
          </h1>
        </div>
        <div className="flex gap-3">
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="bg-charcoal text-white font-inter text-2xs tracking-widest uppercase px-5 py-2.5 hover:bg-gold transition-colors rounded-sm"
            >
              Admin Dashboard
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="border border-beige text-charcoal hover:border-charcoal font-inter text-2xs tracking-widest uppercase px-5 py-2.5 transition-colors rounded-sm cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Profile view layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Navigation tabs column */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible border-b lg:border-b-0 border-beige/35 pb-2 lg:pb-0 gap-1.5 lg:gap-2">
          {[
            { id: 'profile', name: 'My Profile', icon: User },
            { id: 'orders', name: 'Order History', icon: ShoppingBag },
            { id: 'bookings', name: 'Ritual Bookings', icon: Calendar },
            { id: 'chat', name: 'Live Chat', icon: MessageSquare },
            { id: 'wishlist', name: 'My Wishlist', icon: Heart },
            { id: 'addresses', name: 'Addresses', icon: MapPin },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-sm font-inter text-xs tracking-wider uppercase text-left transition-all flex-shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-gold text-white font-semibold shadow-2xs'
                    : 'bg-cream text-charcoal/70 border border-beige/25 hover:bg-beige/20'
                }`}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Tab contents panel */}
        <div className="lg:col-span-9 bg-white border border-beige/35 p-6 md:p-8 rounded-sm shadow-2xs min-h-[400px]">
          {/* loading indicator */}
          {loadingDb && (
            <div className="flex justify-center items-center py-12 text-charcoal/40 font-inter text-xs uppercase">
              <span>Syncing database records...</span>
            </div>
          )}

          {/* 1. Profile tab */}
          {!loadingDb && activeTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="font-playfair text-xl text-charcoal border-b border-beige/30 pb-2">Profile Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-inter text-xs">
                <div>
                  <span className="text-charcoal/40 uppercase tracking-widest text-[9px] block">Full Name</span>
                  <span className="font-semibold text-charcoal">{user.firstName} {user.lastName}</span>
                </div>
                <div>
                  <span className="text-charcoal/40 uppercase tracking-widest text-[9px] block">Email</span>
                  <span className="font-semibold text-charcoal">{user.email}</span>
                </div>
                <div>
                  <span className="text-charcoal/40 uppercase tracking-widest text-[9px] block">Phone</span>
                  <span className="font-semibold text-charcoal">{user.phone || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-charcoal/40 uppercase tracking-widest text-[9px] block">Account Status</span>
                  <span className="font-semibold capitalize text-gold-dark">{user.role}</span>
                </div>
              </div>
            </div>
          )}

          {/* 2. Orders tab */}
          {!loadingDb && activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="font-playfair text-xl text-charcoal border-b border-beige/30 pb-2">Purchase History</h2>
              {orders.length === 0 ? (
                <div className="text-center py-12 text-charcoal/50 font-cormorant text-xl">
                  No purchases logged on this account.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="border border-beige/40 rounded-sm p-4 text-xs font-inter space-y-2">
                      <div className="flex justify-between font-semibold border-b border-beige/20 pb-2">
                        <span>Order Reference: #{ord.id.slice(0, 8).toUpperCase()}</span>
                        <span className="text-gold-dark capitalize">{ord.status}</span>
                      </div>
                      <div className="flex justify-between text-charcoal/60">
                        <span>Date: {new Date(ord.created_at).toLocaleDateString()}</span>
                        <span>Total amount: ${Number(ord.total).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. Bookings tab */}
          {!loadingDb && activeTab === 'bookings' && (
            <div className="space-y-6">
              <h2 className="font-playfair text-xl text-charcoal border-b border-beige/30 pb-2">Sanctuary Ritual Bookings</h2>
              {bookings.length === 0 ? (
                <div className="text-center py-12 text-charcoal/50 font-cormorant text-xl">
                  No scheduled facial therapies found.
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((b) => (
                    <div key={b.id} className="border border-beige/40 rounded-sm p-4 text-xs font-inter space-y-2">
                      <div className="flex justify-between font-semibold border-b border-beige/20 pb-2">
                        <span>{b.services?.name}</span>
                        <span className="text-gold-dark capitalize">{b.status}</span>
                      </div>
                      <div className="flex justify-between text-charcoal/60">
                        <span>Date: {b.appointment_date} at {b.appointment_time}</span>
                        <span>Duration: {b.services?.duration_minutes} mins</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. Wishlist tab */}
          {!loadingDb && activeTab === 'wishlist' && (
            <div className="space-y-6">
              <h2 className="font-playfair text-xl text-charcoal border-b border-beige/30 pb-2">My Saved Rituals</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-12 text-charcoal/50 font-cormorant text-xl">
                  No items in wishlist.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((item) => (
                    <div key={item.id} className="border border-beige/40 rounded-sm p-3 flex space-x-3 items-center">
                      <div className="w-12 h-16 bg-cream border border-beige/25 rounded-xs overflow-hidden flex-shrink-0">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-playfair text-xs text-charcoal leading-snug line-clamp-1">
                          <Link href={`/shop/${item.slug}`}>{item.name}</Link>
                        </h3>
                        <p className="font-inter text-xs text-charcoal font-semibold mt-1">${item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => toggleWishlist(item)}
                        className="text-rose hover:text-charcoal transition-colors font-inter text-2xs uppercase tracking-widest font-semibold px-2 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. Addresses tab */}
          {!loadingDb && activeTab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="font-playfair text-xl text-charcoal border-b border-beige/30 pb-2">Stored Shipping Details</h2>
              {addresses.length === 0 ? (
                <div className="text-center py-12 text-charcoal/50 font-cormorant text-xl">
                  No registered shipping addresses found.
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="border border-beige/40 rounded-sm p-4 text-xs font-inter space-y-1 relative">
                      <p className="font-semibold text-charcoal">{addr.first_name} {addr.last_name}</p>
                      <p className="text-charcoal/70">{addr.line1}</p>
                      <p className="text-charcoal/70">{addr.city}, {addr.state} {addr.postal_code}</p>
                      <p className="text-charcoal/50">Phone: {addr.phone || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. Live Chat tab */}
          {!loadingDb && activeTab === 'chat' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-beige/30 pb-3">
                <h2 className="font-playfair text-xl text-charcoal font-light">Live Consultation Chat</h2>
                <p className="font-cormorant text-xs text-charcoal/50">Discuss details or concerns about your skincare appointments directly with Katrina.</p>
              </div>

              {bookings.length === 0 ? (
                <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm space-y-4">
                  <MessageSquare className="mx-auto text-beige/80 mb-1" size={28} />
                  <p className="font-cormorant text-lg text-charcoal/60">No skincare bookings found on this account.</p>
                  <p className="font-inter text-2xs text-charcoal/40 max-w-xs mx-auto">
                    Please book a skincare ritual session before initiating a consultation chat.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/booking"
                      className="bg-charcoal text-white font-inter text-3xs tracking-widest uppercase px-6 py-3 hover:bg-gold transition-colors rounded-sm inline-block"
                    >
                      Book a Session
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-cream/20 p-4 border border-beige/30 rounded-sm">
                    <div className="space-y-1">
                      <span className="font-inter text-[9px] uppercase tracking-wider text-charcoal/40 block">Select Booking Session</span>
                      <select
                        value={selectedChatApptId}
                        onChange={(e) => setSelectedChatApptId(e.target.value)}
                        className="px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-charcoal/80 cursor-pointer min-w-[250px]"
                      >
                        {bookings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.services?.name} — {b.appointment_date}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedChatApptId && (
                      <div className="text-xs font-inter text-charcoal/60 bg-white border border-beige/25 px-4 py-2 rounded-sm self-end sm:self-auto">
                        Status: <strong className="capitalize text-gold-dark font-semibold">
                          {bookings.find((b) => b.id === selectedChatApptId)?.status || 'Pending'}
                        </strong>
                      </div>
                    )}
                  </div>

                  {selectedChatApptId ? (
                    <ChatBox
                      appointmentId={selectedChatApptId}
                      senderId={user.id}
                      senderRole="customer"
                      recipientName="Katrina (Esthetician)"
                    />
                  ) : (
                    <div className="text-center py-12 text-charcoal/40 font-inter text-xs uppercase tracking-wider">
                      Please select an appointment above.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

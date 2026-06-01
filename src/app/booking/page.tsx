'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar as CalendarIcon, Phone, MapPin, Clock, ShieldCheck, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';

export default function BookingPage() {
  const router = useRouter();
  const { user, setUser } = useSkincareStore();

  const [services, setServices] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);

  // Form states
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('09:00 AM');
  const [notes, setNotes] = useState('');
  
  // Guest details (used if user is not logged in)
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [createdBooking, setCreatedBooking] = useState<any>(null);

  // Available luxurious morning/afternoon slots
  const timeSlots = [
    '09:00 AM',
    '10:30 AM',
    '12:00 PM',
    '01:30 PM',
    '03:00 PM',
    '04:30 PM'
  ];

  useEffect(() => {
    async function loadServices() {
      try {
        setLoadingServices(true);
        const res = await fetch('/api/services');
        if (!res.ok) throw new Error('Failed to load services');
        const data = await res.json();
        setServices(data || []);
        if (data && data.length > 0) {
          setSelectedServiceId(data[0]._id || data[0].id);
        }
      } catch (err) {
        console.error('Error fetching service listing:', err);
      } finally {
        setLoadingServices(false);
      }
    }
    loadServices();
  }, []);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg('');

    try {
      const selectedService = services.find(s => (s._id || s.id) === selectedServiceId);
      if (!selectedService) {
        throw new Error('Please select a valid treatment service');
      }

      // If user is not logged in, we verify guest details
      const emailToSubmit = user ? user.email : guestEmail;
      const nameToSubmit = user ? `${user.firstName} ${user.lastName}` : guestName;
      const phoneToSubmit = user ? user.phone : guestPhone;

      if (!emailToSubmit || !nameToSubmit) {
        throw new Error('Please provide your name and email address to book');
      }

      if (!user) {
        if (!password) {
          throw new Error('Please create a password to secure your account');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long');
        }
      }

      // Send existing userId if logged in
      const actualUserId = user ? (user.id || (user as any)._id) : null;

      // 2. Submit booking appointment
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: actualUserId,
          email: emailToSubmit,
          firstName: nameToSubmit.split(' ')[0] || 'Guest',
          lastName: nameToSubmit.split(' ').slice(1).join(' ') || 'User',
          phone: phoneToSubmit,
          password: !user ? password : undefined,
          serviceId: selectedService._id || selectedService.id,
          serviceName: selectedService.name,
          appointmentDate,
          appointmentTime,
          notes
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Booking reservation failed');
      }

      const responsePayload = await res.json();
      const booking = responsePayload.appointment;
      setCreatedBooking({
        ...booking,
        serviceName: selectedService.name,
        price: selectedService.price,
        durationMinutes: selectedService.durationMinutes
      });

      // Automatically sign in the user if profile is returned
      if (responsePayload.user) {
        setUser({
          id: responsePayload.user.id || responsePayload.user._id,
          email: responsePayload.user.email,
          firstName: responsePayload.user.firstName,
          lastName: responsePayload.user.lastName,
          role: responsePayload.user.role || 'customer',
          phone: responsePayload.user.phone
        });
      }
      setStatus('success');
    } catch (err: any) {
      console.error('Booking submission error:', err);
      setStatus('error');
      setErrorMsg(err.message || 'An error occurred while confirming your session. Please try again.');
    }
  };

  // Restrict date selection to today or future
  const getTodayString = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  };

  if (status === 'success' && createdBooking) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-8 animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cream border border-gold/40 text-gold-dark">
          <CheckCircle2 size={36} strokeWidth={1.2} />
        </div>

        <div className="space-y-3">
          <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
            Reservation Confirmed
          </span>
          <h1 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light">
            Your Skin Ritual is Booked!
          </h1>
          <p className="font-cormorant text-lg text-charcoal/70 max-w-lg mx-auto">
            Thank you. Katrina has reserved your slot. A clinical consultation check-in has been sent to your email.
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-cream border border-beige/40 rounded-sm p-6 text-left max-w-md mx-auto space-y-4 shadow-sm font-inter text-xs">
          <div className="border-b border-beige/35 pb-3">
            <h3 className="font-playfair text-base text-charcoal font-semibold">{createdBooking.serviceName}</h3>
            <p className="text-charcoal/50 text-2xs mt-1">Duration: {createdBooking.durationMinutes} Mins | Price: ${createdBooking.price}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-charcoal/50 block">Date</span>
              <span className="font-semibold text-charcoal">{createdBooking.appointmentDate}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-charcoal/50 block">Time Slot</span>
              <span className="font-semibold text-charcoal">{createdBooking.appointmentTime}</span>
            </div>
          </div>
          {createdBooking.notes && (
            <div className="border-t border-beige/30 pt-3">
              <span className="text-[10px] uppercase tracking-wider text-charcoal/50 block">Special Notes</span>
              <p className="text-charcoal/70 mt-1 italic font-cormorant text-sm">"{createdBooking.notes}"</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 max-w-md mx-auto">
          <Link
            href="/account"
            className="bg-[#1F2020] text-white font-inter text-xs tracking-widest uppercase py-4 px-6 rounded-sm w-full hover:bg-gold transition-colors text-center shadow-md"
          >
            Manage Bookings
          </Link>
          <Link
            href="/"
            className="border border-beige text-charcoal font-inter text-xs tracking-widest uppercase py-4 px-6 rounded-sm w-full hover:bg-beige/10 transition-colors text-center"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-4">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Schedule Sanctuary Visit
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl text-charcoal font-light">
          Book Your Skin Ritual
        </h1>
        <p className="font-cormorant text-lg text-charcoal/70">
          Select your customized clinical facial, anti-aging modality, or consultation directly below to book your appointment.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Booking details & policies */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-32">
          {/* Details card */}
          <div className="bg-cream border border-beige/40 p-6 rounded-sm space-y-6">
            <h3 className="font-playfair text-lg text-charcoal">Pensacola Studio</h3>
            
            <div className="space-y-4 font-inter text-xs text-charcoal/80">
              <div className="flex items-start space-x-3">
                <MapPin size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>
                  24 N Tarragona St<br />
                  Pensacola, Florida
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone size={16} className="text-gold flex-shrink-0" />
                <a href="tel:+18506372001" className="hover:text-charcoal transition-colors">+1 (850) 637-2001</a>
              </div>
              <div className="flex items-start space-x-3">
                <Clock size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <span>
                  Tuesday - Friday: 9:00 AM - 6:00 PM<br />
                  Saturday: 9:00 AM - 4:00 PM<br />
                  Sunday & Monday: Closed
                </span>
              </div>
            </div>
          </div>

          {/* Booking Policies */}
          <div className="border border-beige/35 p-6 rounded-sm bg-white space-y-4">
            <h4 className="font-playfair text-xs tracking-wider uppercase text-charcoal/80 font-bold flex items-center">
              <ShieldCheck size={14} className="text-gold mr-2" />
              Sanctuary Policies
            </h4>
            <ul className="space-y-3 font-inter text-2xs text-charcoal/60 leading-relaxed">
              <li>
                <strong>24-Hour Cancellation:</strong> Please reschedule or cancel your session at least 24 hours in advance to avoid a service cancellation fee.
              </li>
              <li>
                <strong>Arrival Time:</strong> We recommend arriving 10 minutes prior to your facial to unwind and fill out any custom intake paperwork.
              </li>
              <li>
                <strong>Skin Prep:</strong> Avoid aggressive chemical peeling or tanning sessions for 7 days preceding custom facial therapies.
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side: Custom Booking Form */}
        <div className="lg:col-span-8 bg-white border border-beige/40 p-8 rounded-sm shadow-md space-y-6">
          <div className="border-b border-beige/35 pb-3">
            <h3 className="font-playfair text-xl text-charcoal font-light">Ritual Selection</h3>
            <p className="font-cormorant text-sm text-charcoal/60">Confirm your timing options to request booking schedule.</p>
          </div>

          {loadingServices ? (
            <div className="flex justify-center items-center py-20 text-charcoal/45 font-inter text-xs uppercase tracking-wider">
              <span>Loading treatment menu...</span>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {/* Service Select */}
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60">Select Treatment</label>
                <select
                  required
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold text-charcoal/80 cursor-pointer"
                >
                  {services.map((service) => (
                    <option key={service._id || service.id} value={service._id || service.id}>
                      {service.name} — ${service.price} ({service.durationMinutes} Mins)
                    </option>
                  ))}
                </select>
              </div>

              {/* Date and Time selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Preferred Date</label>
                  <input
                    type="date"
                    required
                    min={getTodayString()}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Preferred Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setAppointmentTime(slot)}
                        className={`py-2 px-1 rounded-sm border font-inter text-3xs tracking-wider transition-all uppercase text-center cursor-pointer ${
                          appointmentTime === slot
                            ? 'bg-gold border-gold text-white font-semibold'
                            : 'border-beige/65 hover:border-charcoal/60 bg-white text-charcoal/80'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Guest Customer Information (Only shown if NOT logged in) */}
              {!user && (
                <div className="border-t border-beige/30 pt-6 space-y-4">
                  <h4 className="font-playfair text-xs tracking-wider uppercase text-gold-dark font-bold">Your Contact Information</h4>
                  <p className="font-cormorant text-xs text-charcoal/50 leading-relaxed -mt-2">
                    Please provide your contact details to complete this booking as a guest (we'll automatically create a client account for your records).
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Full Name</label>
                      <input
                        type="text"
                        required={!user}
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Sarah Jenkins"
                        className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Email Address</label>
                      <input
                        type="email"
                        required={!user}
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="sarah.jenkins@gmail.com"
                        className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Phone Number</label>
                      <input
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+1 850-222-3333"
                        className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Create Password</label>
                      <input
                        type="password"
                        required={!user}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Confirm Password</label>
                      <input
                        type="password"
                        required={!user}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Special notes */}
              <div className="space-y-1">
                <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Skin Concerns or Special Notes</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell Katrina about your skin type, allergies, main target concerns, or special requests..."
                  className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
                />
              </div>

              {status === 'error' && (
                <div className="flex items-center space-x-2 text-rose-600 bg-rose-50/50 p-3 rounded-xs border border-rose-200">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <p className="font-inter text-2xs font-medium">{errorMsg}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full bg-[#1F2020] text-white font-inter text-xs tracking-widest uppercase py-4 rounded-sm hover:bg-gold transition-all duration-300 shadow-md flex items-center justify-center space-x-2 cursor-pointer font-semibold"
              >
                {status === 'submitting' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    <span>Reserving Slot...</span>
                  </>
                ) : (
                  <span>Book Skincare Therapy Session</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

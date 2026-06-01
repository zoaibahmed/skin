'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSkincareStore } from '@/lib/store';
import { BarChart3, ShoppingBag, Calendar, MessageSquare, Settings, Users, ArrowUpRight, TrendingUp, Sparkles, ShieldCheck, Mail, CheckCircle2, XCircle, Plus, Tag, Package, User, Clock, AlertTriangle, Check, Trash2, Star } from 'lucide-react';
import ChatBox from '@/app/components/ChatBox';

export default function AdminDashboard() {
  const { user, setUser } = useSkincareStore();
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'products' | 'services' | 'bookings' | 'reviews' | 'settings' | 'messages' | 'chats'>('analytics');

  // Supabase fetched states
  const [analyticsData, setAnalyticsData] = useState<any>({
    totalSales: 2450.00,
    ordersCount: 38,
    bookingsCount: 14,
    reviewsCount: 3,
  });

  const [dbOrders, setDbOrders] = useState<any[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [dbServices, setDbServices] = useState<any[]>([]);
  const [dbBookings, setDbBookings] = useState<any[]>([]);
  const [dbReviews, setDbReviews] = useState<any[]>([]);
  const [dbMessages, setDbMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Business settings state
  const [businessSettings, setBusinessSettings] = useState({
    name: 'Epiphany Skincare',
    phone: '+1 850-637-2001',
    address: '24 N Tarragona St, Pensacola, Florida',
  });

  // Product CRUD states
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productFormData, setProductFormData] = useState({
    name: '',
    slug: '',
    category: '',
    description: '',
    ingredients: '',
    benefits: '',
    directions: '',
    price: '',
    salePrice: '',
    sku: '',
    collectionName: 'Standard',
    imageUrl1: '',
    imageUrl2: '',
    imageUrl3: '',
    quantity: '0',
    lowStockThreshold: '5'
  });

  // Service CRUD states
  const [isServiceFormOpen, setIsServiceFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<any | null>(null);
  const [serviceFormData, setServiceFormData] = useState({
    name: '',
    slug: '',
    category: '',
    description: '',
    benefits: '',
    durationMinutes: '',
    price: '',
    imageUrl: ''
  });

  const [uploadingImage, setUploadingImage] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'imageUrl1' | 'imageUrl2' | 'imageUrl3' | 'serviceImageUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(fieldName);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      if (fieldName === 'serviceImageUrl') {
        setServiceFormData(prev => ({ ...prev, imageUrl: data.imageUrl }));
      } else {
        setProductFormData(prev => ({ ...prev, [fieldName]: data.imageUrl }));
      }
    } catch (err: any) {
      alert('Error uploading file: ' + err.message);
    } finally {
      setUploadingImage(null);
    }
  };

  const slugify = (text: string) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-') // Replace spaces with -
      .replace(/[^\w\-]+/g, '') // Remove all non-word chars
      .replace(/\-\-+/g, '-'); // Replace multiple - with single -
  };

  const handleProductNameChange = (val: string) => {
    setProductFormData(prev => ({
      ...prev,
      name: val,
      slug: slugify(val)
    }));
  };

  const handleServiceNameChange = (val: string) => {
    setServiceFormData(prev => ({
      ...prev,
      name: val,
      slug: slugify(val)
    }));
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin');
      if (!res.ok) {
        throw new Error('Failed to fetch admin data');
      }
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      // Map orders: _id -> id, createdAt -> created_at
      const mappedOrders = (data.orders || []).map((o: any) => ({
        ...o,
        id: o._id || o.id,
        created_at: o.createdAt || o.created_at
      }));
      setDbOrders(mappedOrders);

      // Map products: _id -> id, collectionName -> collection
      const mappedProducts = (data.products || []).map((p: any) => ({
        ...p,
        id: p._id || p.id,
        collection: p.collectionName || p.collection || 'Standard'
      }));
      setDbProducts(mappedProducts);

      // Map services: _id -> id
      const mappedServices = (data.services || []).map((s: any) => ({
        ...s,
        id: s._id || s.id,
      }));
      setDbServices(mappedServices);

      // Map bookings (appointments)
      const mappedBookings = (data.appointments || []).map((b: any) => ({
        id: b._id || b.id,
        appointment_date: b.appointmentDate || b.appointment_date,
        appointment_time: b.appointmentTime || b.appointment_time,
        status: b.status,
        profiles: {
          first_name: b.userId?.firstName || 'Guest',
          last_name: b.userId?.lastName || 'User'
        },
        services: {
          name: b.serviceId?.name || b.serviceName || 'Custom Service'
        }
      }));
      setDbBookings(mappedBookings);

      // Map reviews
      const mappedReviews = (data.reviews || []).map((r: any) => ({
        id: r._id || r.id,
        reviewer_name: r.reviewerName || r.reviewer_name || 'Anonymous Guest',
        rating: r.rating,
        comment: r.comment,
        is_approved: r.isApproved !== undefined ? r.isApproved : r.is_approved,
        source: r.source || 'site',
        created_at: r.createdAt || r.created_at
      }));
      setDbReviews(mappedReviews);

      // Map messages
      const mappedMessages = (data.messages || []).map((m: any) => ({
        id: m._id || m.id,
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        created_at: m.createdAt || m.created_at
      }));
      setDbMessages(mappedMessages);

      // Set stats
      if (data.stats) {
        setAnalyticsData({
          totalSales: data.stats.totalSales || 0,
          ordersCount: data.stats.ordersCount || 0,
          bookingsCount: data.stats.bookingsCount || 0,
          reviewsCount: data.stats.reviewsCount || 0
        });
      }
    } catch (err) {
      console.error('Error loading admin dashboard tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadAdminData();
  }, [user]);

  // Product CRUD Action Handlers
  const openNewProductForm = () => {
    setEditingProduct(null);
    setProductFormData({
      name: '',
      slug: '',
      category: '',
      description: '',
      ingredients: '',
      benefits: '',
      directions: '',
      price: '',
      salePrice: '',
      sku: '',
      collectionName: 'Standard',
      imageUrl1: '',
      imageUrl2: '',
      imageUrl3: '',
      quantity: '0',
      lowStockThreshold: '5'
    });
    setIsProductFormOpen(true);
  };

  const openEditProductForm = (product: any) => {
    setEditingProduct(product);
    const urls = product.imageUrls || [];
    setProductFormData({
      name: product.name || '',
      slug: product.slug || '',
      category: product.category || '',
      description: product.description || '',
      ingredients: product.ingredients || '',
      benefits: Array.isArray(product.benefits) ? product.benefits.join(', ') : '',
      directions: product.directions || '',
      price: product.price?.toString() || '',
      salePrice: product.salePrice?.toString() || '',
      sku: product.sku || '',
      collectionName: product.collectionName || product.collection || 'Standard',
      imageUrl1: urls[0] || product.imageUrl || product.image_url || '',
      imageUrl2: urls[1] || '',
      imageUrl3: urls[2] || '',
      quantity: product.quantity?.toString() || '0',
      lowStockThreshold: product.lowStockThreshold?.toString() || '5'
    });
    setIsProductFormOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const urls = [productFormData.imageUrl1, productFormData.imageUrl2, productFormData.imageUrl3].filter(u => u);
      const payload: any = {
        name: productFormData.name,
        slug: productFormData.slug,
        category: productFormData.category,
        description: productFormData.description,
        ingredients: productFormData.ingredients,
        benefits: productFormData.benefits.split(',').map(b => b.trim()).filter(b => b),
        directions: productFormData.directions,
        price: parseFloat(productFormData.price),
        salePrice: productFormData.salePrice ? parseFloat(productFormData.salePrice) : undefined,
        sku: productFormData.sku || undefined,
        collectionName: productFormData.collectionName,
        imageUrl: urls[0] || '',
        imageUrls: urls,
        quantity: parseInt(productFormData.quantity) || 0,
        lowStockThreshold: parseInt(productFormData.lowStockThreshold) || 5,
      };

      let res;
      if (editingProduct) {
        payload.id = editingProduct.id || editingProduct._id;
        res = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save product');
      }

      setIsProductFormOpen(false);
      setEditingProduct(null);
      loadAdminData();
    } catch (err: any) {
      alert('Error saving product: ' + err.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product');
      }
      loadAdminData();
    } catch (err: any) {
      alert('Error deleting product: ' + err.message);
    }
  };

  // Service CRUD Action Handlers
  const openNewServiceForm = () => {
    setEditingService(null);
    setServiceFormData({
      name: '',
      slug: '',
      category: '',
      description: '',
      benefits: '',
      durationMinutes: '',
      price: '',
      imageUrl: ''
    });
    setIsServiceFormOpen(true);
  };

  const openEditServiceForm = (service: any) => {
    setEditingService(service);
    setServiceFormData({
      name: service.name || '',
      slug: service.slug || '',
      category: service.category || '',
      description: service.description || '',
      benefits: Array.isArray(service.benefits) ? service.benefits.join(', ') : '',
      durationMinutes: service.durationMinutes?.toString() || service.duration_minutes?.toString() || '',
      price: service.price?.toString() || '',
      imageUrl: service.imageUrl || service.image_url || ''
    });
    setIsServiceFormOpen(true);
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        name: serviceFormData.name,
        slug: serviceFormData.slug,
        category: serviceFormData.category,
        description: serviceFormData.description,
        benefits: serviceFormData.benefits.split(',').map(b => b.trim()).filter(b => b),
        durationMinutes: parseInt(serviceFormData.durationMinutes) || 0,
        price: parseFloat(serviceFormData.price),
        imageUrl: serviceFormData.imageUrl
      };

      let res;
      if (editingService) {
        payload.id = editingService.id || editingService._id;
        res = await fetch('/api/services', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save service');
      }

      setIsServiceFormOpen(false);
      setEditingService(null);
      loadAdminData();
    } catch (err: any) {
      alert('Error saving service: ' + err.message);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await fetch(`/api/services?id=${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete service');
      }
      loadAdminData();
    } catch (err: any) {
      alert('Error deleting service: ' + err.message);
    }
  };

  // Action: approve review
  const handleApproveReview = async (reviewId: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'approve-review',
          id: reviewId
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to approve review');
      }

      // Update local state
      setDbReviews(dbReviews.map(r => r.id === reviewId ? { ...r, is_approved: true } : r));
    } catch (err) {
      console.error('Approve review error:', err);
    }
  };

  // Action: delete/reject review
  const handleRejectReview = async (reviewId: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'reject-review',
          id: reviewId
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to reject review');
      }

      // Update local state
      setDbReviews(dbReviews.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error('Reject review error:', err);
    }
  };

  // Action: update order status
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'update-order-status',
          id: orderId,
          status: status
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update order status');
      }

      // Update local state
      setDbOrders(dbOrders.map(o => o.id === orderId ? { ...o, status: status } : o));
    } catch (err) {
      console.error('Update order status error:', err);
    }
  };

  // Demo Admin shortcut
  const handleDemoAdminLogin = () => {
    setUser({
      id: '000000000000000000000000',
      email: 'katrina@epiphanyskincare.com',
      firstName: 'Katrina',
      lastName: 'Esthetician',
      role: 'admin',
      phone: '+1 850-637-2001'
    });
  };

  // Access check
  if (user?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center space-y-6">
        <XCircle size={48} className="text-rose mx-auto stroke-[1.5]" />
        <h1 className="font-playfair text-3xl text-charcoal font-light">Access Denied</h1>
        <p className="font-inter text-xs text-charcoal/60 leading-relaxed">
          You do not have administration privileges to view this control panel. Log in with admin credentials or utilize our sandbox simulation below.
        </p>
        <div className="pt-4 flex flex-col gap-3">
          <button
            onClick={handleDemoAdminLogin}
            className="w-full bg-gold text-white font-inter text-xs tracking-widest uppercase py-3.5 rounded-sm hover:bg-gold-dark transition-colors cursor-pointer"
          >
            Log in as Katrina (Admin)
          </button>
          <Link
            href="/"
            className="font-inter text-xs tracking-widest uppercase text-charcoal/50 hover:text-charcoal hover:underline"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 space-y-12 min-h-screen">
      {/* Premium Header */}
      <div className="relative overflow-hidden rounded-sm border border-beige/40 bg-cream p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-rose/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 space-y-2">
          <span className="font-inter text-[9px] text-gold-dark tracking-[0.3em] uppercase font-bold flex items-center">
            <ShieldCheck size={12} className="mr-1.5 text-gold animate-pulse" />
            Epiphany Skincare Sanctuary Control Hub
          </span>
          <h1 className="font-playfair text-3xl sm:text-4xl text-charcoal font-light tracking-wide">
            Esthetician Operations
          </h1>
          <p className="font-cormorant text-sm text-charcoal/60 italic">
            Monitor appointments, e-commerce transactions, customer reviews, and ES Naturals inventory.
          </p>
        </div>
        <div className="relative z-10 flex items-center space-x-3 bg-white/80 backdrop-blur-md border border-beige/50 px-4 py-2.5 rounded-sm shadow-3xs">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="font-inter text-xs text-charcoal/80">
            Active Admin: <strong className="font-semibold text-charcoal">Katrina (Esthetician)</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 border-b lg:border-b-0 border-beige/35 pb-3 lg:pb-0">
          {[
            { id: 'analytics', name: 'Overview & Stats', icon: BarChart3 },
            { id: 'orders', name: 'Manage Orders', icon: ShoppingBag },
            { id: 'products', name: 'Manage Products', icon: Package },
            { id: 'services', name: 'Manage Services', icon: Sparkles },
            { id: 'bookings', name: 'Appointments', icon: Calendar },
            { id: 'chats', name: 'Live Chat', icon: MessageSquare },
            { id: 'reviews', name: 'Reviews Moderation', icon: Star },
            { id: 'messages', name: 'Inquiry Inbox', icon: Mail },
            { id: 'settings', name: 'Sanctuary Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-3 px-5 py-4 rounded-sm font-inter text-[10px] tracking-[0.18em] uppercase text-left transition-all duration-300 flex-shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-charcoal text-white font-semibold shadow-md border-l-4 border-l-gold translate-x-1'
                    : 'bg-cream text-charcoal/70 border border-beige/25 hover:bg-beige/40 hover:text-charcoal hover:translate-x-0.5'
                }`}
              >
                <Icon size={14} strokeWidth={1.5} className={isActive ? 'text-gold' : 'text-charcoal/50'} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Action Panel */}
        <div className="lg:col-span-9 bg-white border border-beige/35 rounded-sm shadow-xs min-h-[550px] relative overflow-hidden flex flex-col">
          {/* Gold indicator line */}
          <div className="w-full h-[2px] bg-gradient-to-r from-gold-dark via-gold to-gold-dark" />
          
          <div className="p-6 md:p-8 flex-grow">
            {loading && (
              <div className="flex flex-col justify-center items-center py-24 space-y-4">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                <span className="font-inter text-[10px] text-charcoal/50 uppercase tracking-[0.2em]">
                  Retrieving Secure Records...
                </span>
              </div>
            )}

            {/* 1. Analytics / Overview Subpanel */}
            {!loading && activeTab === 'analytics' && (
              <div className="space-y-8 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">Performance Metrics</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Overall health of the Epiphany ecosystem.</p>
                </div>
                
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="bronze-glow-gradient border border-beige/35 p-6 rounded-sm space-y-3 shadow-3xs flex flex-col justify-between">
                    <div>
                      <span className="font-inter text-[8px] uppercase tracking-[0.25em] text-charcoal/60 block">Gross Revenue</span>
                      <p className="font-playfair text-2xl font-bold text-charcoal mt-1">
                        ${Number(analyticsData.totalSales).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="flex items-center text-[10px] text-emerald-800 font-semibold pt-1 border-t border-charcoal/5">
                      <ArrowUpRight size={12} className="mr-0.5" />
                      <span>+12.4% this month</span>
                    </div>
                  </div>

                  <div className="bg-cream border border-beige/30 p-6 rounded-sm space-y-3 shadow-3xs flex flex-col justify-between">
                    <div>
                      <span className="font-inter text-[8px] uppercase tracking-[0.25em] text-charcoal/60 block">E-Com Orders</span>
                      <p className="font-playfair text-2xl font-bold text-charcoal mt-1">{analyticsData.ordersCount}</p>
                    </div>
                    <div className="flex items-center text-[10px] text-emerald-800 font-semibold pt-1 border-t border-charcoal/5">
                      <ArrowUpRight size={12} className="mr-0.5" />
                      <span>+8.2% this month</span>
                    </div>
                  </div>

                  <div className="botanical-glow-gradient border border-beige/35 p-6 rounded-sm space-y-3 shadow-3xs flex flex-col justify-between">
                    <div>
                      <span className="font-inter text-[8px] uppercase tracking-[0.25em] text-charcoal/60 block">Facial Bookings</span>
                      <p className="font-playfair text-2xl font-bold text-charcoal mt-1">{analyticsData.bookingsCount}</p>
                    </div>
                    <div className="flex items-center text-[10px] text-emerald-800 font-semibold pt-1 border-t border-charcoal/5">
                      <ArrowUpRight size={12} className="mr-0.5" />
                      <span>+14.0% this month</span>
                    </div>
                  </div>

                  <div className="blush-pearl-gradient border border-beige/35 p-6 rounded-sm space-y-3 shadow-3xs flex flex-col justify-between">
                    <div>
                      <span className="font-inter text-[8px] uppercase tracking-[0.25em] text-charcoal/60 block">Active Reviews</span>
                      <p className="font-playfair text-2xl font-bold text-charcoal mt-1">{analyticsData.reviewsCount}</p>
                    </div>
                    <div className="flex items-center text-[10px] text-gold-dark font-semibold pt-1 border-t border-charcoal/5">
                      <Sparkles size={10} className="mr-1 text-gold" />
                      <span>100% 5-Star Rating</span>
                    </div>
                  </div>
                </div>

                {/* Pensacola Spa Details */}
                <div className="bg-cream/30 border border-beige/30 p-6 rounded-sm grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-3">
                    <h3 className="font-playfair text-base text-charcoal flex items-center font-medium">
                      <Sparkles size={16} className="text-gold mr-2" />
                      Sanctuary Synchronization Active
                    </h3>
                    <p className="font-inter text-xs text-charcoal/65 leading-relaxed">
                      Your platform is connected to local MongoDB instance. In-store scheduling blocks are synchronized, and inventory updates decrement levels in real-time.
                    </p>
                  </div>
                  <div className="border-t md:border-t-0 md:border-l border-beige/40 pt-4 md:pt-0 md:pl-6 space-y-2 text-xs font-inter text-charcoal/65">
                    <div className="flex justify-between">
                      <span>MongoDB Connection Status:</span>
                      <span className="text-emerald-700 font-semibold uppercase tracking-wider text-[10px]">Connected</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Compass Schema Sync:</span>
                      <span className="text-emerald-700 font-semibold uppercase tracking-wider text-[10px]">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Receipt Service (Resend):</span>
                      <span className="text-emerald-700 font-semibold uppercase tracking-wider text-[10px]">Ready</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Orders Panel */}
            {!loading && activeTab === 'orders' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">E-Commerce Orders</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Manage customer retail product delivery states.</p>
                </div>

                {dbOrders.length === 0 ? (
                  <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                    <ShoppingBag className="mx-auto text-beige/80 mb-3" size={24} />
                    <p className="font-cormorant text-lg text-charcoal/50">No orders registered in the system.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dbOrders.map(o => {
                      const customerName = o.shippingAddress?.firstName 
                        ? `${o.shippingAddress.firstName} ${o.shippingAddress.lastName}` 
                        : (o.guestFirstName ? `${o.guestFirstName} ${o.guestLastName}` : 'Guest Customer');
                      
                      const email = o.shippingAddress?.email || o.guestEmail || 'N/A';
                      const itemsText = o.items ? o.items.map((i: any) => `${i.name} (x${i.quantity})`).join(', ') : 'No items';

                      const statusColors = {
                        pending: 'bg-amber-50 text-amber-800 border-amber-300',
                        processing: 'bg-gold/10 text-gold-dark border-gold/30',
                        shipped: 'bg-emerald-50 text-emerald-800 border-emerald-300',
                        delivered: 'bg-charcoal text-white border-charcoal/80',
                        cancelled: 'bg-rose-50 text-rose-800 border-rose-300',
                      };

                      const currentStatusColor = statusColors[o.status as keyof typeof statusColors] || 'bg-cream text-charcoal border-beige';

                      return (
                        <div key={o.id} className="border border-beige/40 p-5 rounded-sm space-y-4 bg-cream/10 hover:shadow-3xs transition-shadow">
                          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-beige/20 pb-3">
                            <div className="flex items-center space-x-3">
                              <span className="font-mono text-xs font-semibold text-charcoal">
                                #{o.id.slice(-8).toUpperCase()}
                              </span>
                              <span className="font-inter text-[10px] text-charcoal/40">
                                {o.created_at ? new Date(o.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' }) : ''}
                              </span>
                            </div>
                            <span className={`font-inter text-[9px] font-bold tracking-wider uppercase px-2.5 py-0.5 border rounded-xs ${currentStatusColor}`}>
                              {o.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-inter text-charcoal/70">
                            <div className="space-y-1">
                              <p className="font-semibold text-charcoal flex items-center">
                                <User size={12} className="mr-1.5 text-gold-dark" />
                                {customerName}
                              </p>
                              <p className="text-charcoal/50 pl-4.5">{email}</p>
                              {o.shippingAddress && (
                                <p className="text-charcoal/50 pl-4.5 text-[11px] leading-snug">
                                  {o.shippingAddress.line1}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.postalCode}
                                </p>
                              )}
                            </div>
                            <div className="space-y-1 md:text-right">
                              <p className="font-semibold text-charcoal/80">Items Purchased</p>
                              <p className="text-charcoal/60 truncate max-w-sm ml-auto text-[11px]" title={itemsText}>{itemsText}</p>
                              <p className="text-sm font-bold text-charcoal pt-1.5">
                                Total Paid: ${Number(o.total).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* Order Actions */}
                          {(o.status === 'processing' || o.status === 'shipped') && (
                            <div className="flex justify-end pt-3 border-t border-beige/25">
                              {o.status === 'processing' && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(o.id, 'shipped')}
                                  className="bg-gold text-white font-inter text-3xs tracking-widest uppercase px-4 py-2 hover:bg-gold-dark rounded-xs transition-colors"
                                >
                                  Mark as Shipped
                                </button>
                              )}
                              {o.status === 'shipped' && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(o.id, 'delivered')}
                                  className="bg-charcoal text-white font-inter text-3xs tracking-widest uppercase px-4 py-2 hover:bg-[#151616] rounded-xs transition-colors"
                                >
                                  Mark as Delivered
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 3. Products Panel Redesigned to Cards with Images */}
            {!loading && activeTab === 'products' && (
              <div className="space-y-6 animate-fade-in">
                {isProductFormOpen ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center border-b border-beige/30 pb-3">
                      <div>
                        <h2 className="font-playfair text-xl text-charcoal font-light">
                          {editingProduct ? 'Edit Formula Details' : 'Introduce New Formula'}
                        </h2>
                        <p className="font-cormorant text-xs text-charcoal/50">
                          {editingProduct ? 'Modify current parameters in collection.' : 'Populate properties to publish new ritual product.'}
                        </p>
                      </div>
                      <button
                        onClick={() => { setIsProductFormOpen(false); setEditingProduct(null); }}
                        className="font-inter text-3xs tracking-widest uppercase border border-beige px-4 py-2 hover:bg-cream rounded-sm transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <form onSubmit={handleProductSubmit} className="space-y-6 font-inter text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Name */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Product Name *</label>
                          <input
                            type="text"
                            required
                            value={productFormData.name}
                            onChange={(e) => handleProductNameChange(e.target.value)}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., ES Naturals Aloe Hydrating Gel"
                          />
                        </div>

                        {/* Slug */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">URL Slug *</label>
                          <input
                            type="text"
                            required
                            value={productFormData.slug}
                            onChange={(e) => setProductFormData({ ...productFormData, slug: slugify(e.target.value) })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-mono"
                            placeholder="e.g., es-naturals-aloe-hydrating-gel"
                          />
                        </div>

                        {/* Category */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Category *</label>
                          <select
                            required
                            value={productFormData.category}
                            onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold bg-white"
                          >
                            <option value="">Select Category</option>
                            <option value="Cleansers">Cleansers</option>
                            <option value="Serums">Serums</option>
                            <option value="Moisturizers">Moisturizers</option>
                            <option value="Masks">Masks</option>
                            <option value="Toners">Toners</option>
                            <option value="Exfoliators">Exfoliators</option>
                          </select>
                        </div>

                        {/* Collection */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Collection *</label>
                          <select
                            required
                            value={productFormData.collectionName}
                            onChange={(e) => setProductFormData({ ...productFormData, collectionName: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold bg-white"
                          >
                            <option value="Standard">Standard (Epiphany)</option>
                            <option value="ES Naturals Collection">ES Naturals Collection</option>
                          </select>
                        </div>

                        {/* Price */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Retail Price ($) *</label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={productFormData.price}
                            onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 45.00"
                          />
                        </div>

                        {/* Sale Price */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Sale Price ($) (Optional)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={productFormData.salePrice}
                            onChange={(e) => setProductFormData({ ...productFormData, salePrice: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 39.99"
                          />
                        </div>

                        {/* SKU */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">SKU Code</label>
                          <input
                            type="text"
                            value={productFormData.sku}
                            onChange={(e) => setProductFormData({ ...productFormData, sku: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-mono"
                            placeholder="e.g., ES-ALO-GEL-100"
                          />
                        </div>

                        {/* Image Fields (3 Images) */}
                        <div className="space-y-4 md:col-span-2 border-t border-beige/25 pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                              <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Image 1 (Main) *</label>
                              <input
                                type="text"
                                required
                                value={productFormData.imageUrl1}
                                onChange={(e) => setProductFormData({ ...productFormData, imageUrl1: e.target.value })}
                                className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                                placeholder="e.g., /images/products/cleansing-milk.png"
                              />
                              <div className="flex items-center space-x-2 mt-1">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileUpload(e, 'imageUrl1')}
                                  className="font-inter text-[10px] text-charcoal/60 file:mr-2 file:py-1 file:px-2 file:rounded-xs file:border file:border-beige/60 file:bg-cream file:text-charcoal/70 file:text-[9px] file:uppercase file:tracking-wider file:font-semibold hover:file:bg-beige/40 cursor-pointer"
                                />
                                {uploadingImage === 'imageUrl1' && <span className="text-[10px] text-gold font-semibold animate-pulse">Uploading...</span>}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Image 2</label>
                              <input
                                type="text"
                                value={productFormData.imageUrl2}
                                onChange={(e) => setProductFormData({ ...productFormData, imageUrl2: e.target.value })}
                                className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                                placeholder="e.g., /images/products/cleansing-milk-texture.png"
                              />
                              <div className="flex items-center space-x-2 mt-1">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileUpload(e, 'imageUrl2')}
                                  className="font-inter text-[10px] text-charcoal/60 file:mr-2 file:py-1 file:px-2 file:rounded-xs file:border file:border-beige/60 file:bg-cream file:text-charcoal/70 file:text-[9px] file:uppercase file:tracking-wider file:font-semibold hover:file:bg-beige/40 cursor-pointer"
                                />
                                {uploadingImage === 'imageUrl2' && <span className="text-[10px] text-gold font-semibold animate-pulse">Uploading...</span>}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Image 3</label>
                              <input
                                type="text"
                                value={productFormData.imageUrl3}
                                onChange={(e) => setProductFormData({ ...productFormData, imageUrl3: e.target.value })}
                                className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                                placeholder="e.g., /images/products/cleansing-milk-back.png"
                              />
                              <div className="flex items-center space-x-2 mt-1">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileUpload(e, 'imageUrl3')}
                                  className="font-inter text-[10px] text-charcoal/60 file:mr-2 file:py-1 file:px-2 file:rounded-xs file:border file:border-beige/60 file:bg-cream file:text-charcoal/70 file:text-[9px] file:uppercase file:tracking-wider file:font-semibold hover:file:bg-beige/40 cursor-pointer"
                                />
                                {uploadingImage === 'imageUrl3' && <span className="text-[10px] text-gold font-semibold animate-pulse">Uploading...</span>}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Stock Quantity */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Quantity in Stock *</label>
                          <input
                            type="number"
                            required
                            value={productFormData.quantity}
                            onChange={(e) => setProductFormData({ ...productFormData, quantity: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 25"
                          />
                        </div>

                        {/* Low Stock Threshold */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Low Stock Threshold *</label>
                          <input
                            type="number"
                            required
                            value={productFormData.lowStockThreshold}
                            onChange={(e) => setProductFormData({ ...productFormData, lowStockThreshold: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 5"
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Product Description *</label>
                        <textarea
                          required
                          rows={3}
                          value={productFormData.description}
                          onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="Brief summary of what this formula achieves."
                        />
                      </div>

                      {/* Ingredients */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Ingredients List</label>
                        <textarea
                          rows={3}
                          value={productFormData.ingredients}
                          onChange={(e) => setProductFormData({ ...productFormData, ingredients: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="e.g., Aloe Vera Juice, Jojoba Seed Oil..."
                        />
                      </div>

                      {/* Benefits (Comma separated) */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Key Benefits (Comma separated)</label>
                        <textarea
                          rows={2}
                          value={productFormData.benefits}
                          onChange={(e) => setProductFormData({ ...productFormData, benefits: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="e.g., Deeply hydrates skin, Reddening reduction, Plumps skin lines"
                        />
                      </div>

                      {/* Directions */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Usage Directions</label>
                        <textarea
                          rows={3}
                          value={productFormData.directions}
                          onChange={(e) => setProductFormData({ ...productFormData, directions: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="How to apply this product during the ritual."
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="bg-gold text-white font-inter text-3xs tracking-widest uppercase py-3.5 px-8 hover:bg-gold-dark transition-colors rounded-sm shadow-2xs font-semibold cursor-pointer"
                        >
                          {editingProduct ? 'Save Product Changes' : 'Publish Product'}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-beige/30 pb-3">
                      <div>
                        <h2 className="font-playfair text-xl text-charcoal font-light">Ritual Formulas</h2>
                        <p className="font-cormorant text-xs text-charcoal/50">Manage prices, details, and inventory of organic products.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={openNewProductForm}
                          className="inline-flex items-center space-x-1.5 bg-gold text-white font-inter text-3xs tracking-widest uppercase px-4 py-2.5 rounded-sm hover:bg-gold-dark transition-colors shadow-2xs font-semibold cursor-pointer"
                        >
                          <Plus size={10} />
                          <span>Create Product</span>
                        </button>
                        <Link
                          href="/shop"
                          className="inline-flex items-center space-x-1.5 bg-charcoal text-white font-inter text-3xs tracking-widest uppercase px-4 py-2.5 rounded-sm hover:bg-black transition-colors shadow-2xs font-semibold"
                        >
                          <span>View Shop</span>
                        </Link>
                      </div>
                    </div>

                    {dbProducts.length === 0 ? (
                      <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                        <Package className="mx-auto text-beige/80 mb-3" size={24} />
                        <p className="font-cormorant text-lg text-charcoal/50">No products loaded in collection.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {dbProducts.map(p => {
                          const isLowStock = p.quantity <= (p.lowStockThreshold || 5);
                          
                          return (
                            <div
                              key={p.id}
                              className="bg-cream/10 border border-beige/40 rounded-sm p-4 hover:shadow-md transition-all duration-500 flex flex-col justify-between group relative overflow-hidden"
                            >
                              {/* Stock status badge */}
                              <div className="absolute top-3 left-3 z-10">
                                {isLowStock ? (
                                  <span className="bg-rose text-charcoal font-inter text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-xs border border-rose-300 shadow-2xs">
                                    Low Stock: {p.quantity} Left
                                  </span>
                                ) : (
                                  <span className="bg-emerald-50 text-emerald-800 font-inter text-[8px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-xs border border-emerald-200 shadow-2xs">
                                    In Stock: {p.quantity}
                                  </span>
                                )}
                              </div>

                              <div className="space-y-4">
                                {/* Product Image */}
                                <div className="aspect-[4/5] bg-cream rounded-xs overflow-hidden relative border border-beige/20 shadow-3xs">
                                  <img
                                    src={p.imageUrl || p.image_url || '/images/products/cleansing-milk.png'}
                                    alt={p.name}
                                    className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-103"
                                  />
                                </div>
                                
                                {/* Product Info */}
                                <div className="space-y-1">
                                  <div className="flex justify-between items-start gap-1">
                                    <p className="font-cormorant text-[10px] text-gold-dark tracking-widest uppercase font-semibold">{p.collection}</p>
                                    <span className="font-inter text-[9px] text-charcoal/40 bg-white px-1.5 py-0.5 rounded-xs border border-beige/35 uppercase tracking-widest">
                                      {p.category}
                                    </span>
                                  </div>
                                  <h4 className="font-playfair text-sm text-charcoal font-light leading-snug min-h-[2.5rem] line-clamp-2">
                                    {p.name}
                                  </h4>
                                </div>
                              </div>

                              {/* Inventory / Metadata Specs */}
                              <div className="border-t border-beige/25 pt-3 mt-4 space-y-2 font-inter text-[10px] text-charcoal/60">
                                <div className="flex justify-between">
                                  <span className="flex items-center">
                                    <Tag size={10} className="mr-1 text-gold" />
                                    SKU Code:
                                  </span>
                                  <span className="font-mono text-charcoal font-medium">{p.sku || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="flex items-center">
                                    <Package size={10} className="mr-1 text-gold" />
                                    Units in Stock:
                                  </span>
                                  <span className={`font-semibold ${isLowStock ? 'text-rose-600' : 'text-emerald-700'}`}>
                                    {p.quantity} Units
                                  </span>
                                </div>
                                <div className="flex justify-between items-baseline pt-1">
                                  <span>Retail Price:</span>
                                  <span className="text-sm font-semibold text-charcoal">
                                    ${Number(p.price).toFixed(2)}
                                  </span>
                                </div>
                              </div>

                              {/* Edit & Delete Actions */}
                              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-beige/20">
                                <button
                                  onClick={() => openEditProductForm(p)}
                                  className="inline-flex items-center space-x-1.5 border border-beige text-charcoal font-inter text-[9px] tracking-widest uppercase px-3 py-1.5 rounded-xs hover:bg-cream transition-colors cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="inline-flex items-center space-x-1.5 bg-rose text-charcoal border border-rose-300 font-inter text-[9px] tracking-widest uppercase px-3 py-1.5 rounded-xs hover:bg-rose-dark transition-colors cursor-pointer"
                                >
                                  <Trash2 size={10} />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Manage Services Panel */}
            {!loading && activeTab === 'services' && (
              <div className="space-y-6 animate-fade-in">
                {isServiceFormOpen ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center border-b border-beige/30 pb-3">
                      <div>
                        <h2 className="font-playfair text-xl text-charcoal font-light">
                          {editingService ? 'Edit Treatment Details' : 'Add New Esthetic Treatment'}
                        </h2>
                        <p className="font-cormorant text-xs text-charcoal/50">
                          {editingService ? 'Modify current signature ritual modalities.' : 'Introduce new custom skincare services to the menu.'}
                        </p>
                      </div>
                      <button
                        onClick={() => { setIsServiceFormOpen(false); setEditingService(null); }}
                        className="font-inter text-3xs tracking-widest uppercase border border-beige px-4 py-2 hover:bg-cream rounded-sm transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <form onSubmit={handleServiceSubmit} className="space-y-6 font-inter text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Name */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Service Name *</label>
                          <input
                            type="text"
                            required
                            value={serviceFormData.name}
                            onChange={(e) => handleServiceNameChange(e.target.value)}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., Advanced Microcurrent Therapy"
                          />
                        </div>

                        {/* Slug */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">URL Slug *</label>
                          <input
                            type="text"
                            required
                            value={serviceFormData.slug}
                            onChange={(e) => setServiceFormData({ ...serviceFormData, slug: slugify(e.target.value) })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-mono"
                            placeholder="e.g., advanced-microcurrent-therapy"
                          />
                        </div>

                        {/* Category */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Category *</label>
                          <select
                            required
                            value={serviceFormData.category}
                            onChange={(e) => setServiceFormData({ ...serviceFormData, category: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold bg-white"
                          >
                            <option value="">Select Category</option>
                            <option value="Facials">Facials</option>
                            <option value="Anti-Aging">Anti-Aging</option>
                            <option value="Acne Treatments">Acne Treatments</option>
                            <option value="Customized Treatments">Customized Treatments</option>
                            <option value="Skin Consultations">Skin Consultations</option>
                          </select>
                        </div>

                        {/* Duration */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Duration (Minutes) *</label>
                          <input
                            type="number"
                            required
                            value={serviceFormData.durationMinutes}
                            onChange={(e) => setServiceFormData({ ...serviceFormData, durationMinutes: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 60"
                          />
                        </div>

                        {/* Price */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Price ($) *</label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={serviceFormData.price}
                            onChange={(e) => setServiceFormData({ ...serviceFormData, price: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., 120.00"
                          />
                        </div>

                        {/* Image URL */}
                        <div className="space-y-1">
                          <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Image Path/URL</label>
                          <input
                            type="text"
                            value={serviceFormData.imageUrl}
                            onChange={(e) => setServiceFormData({ ...serviceFormData, imageUrl: e.target.value })}
                            className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                            placeholder="e.g., /images/services/signature-facial.png"
                          />
                          <div className="flex items-center space-x-2 mt-1">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileUpload(e, 'serviceImageUrl')}
                              className="font-inter text-[10px] text-charcoal/60 file:mr-2 file:py-1 file:px-2 file:rounded-xs file:border file:border-beige/60 file:bg-cream file:text-charcoal/70 file:text-[9px] file:uppercase file:tracking-wider file:font-semibold hover:file:bg-beige/40 cursor-pointer"
                            />
                            {uploadingImage === 'serviceImageUrl' && <span className="text-[10px] text-gold font-semibold animate-pulse">Uploading...</span>}
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Treatment Description *</label>
                        <textarea
                          required
                          rows={4}
                          value={serviceFormData.description}
                          onChange={(e) => setServiceFormData({ ...serviceFormData, description: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="Provide a descriptive overview of the treatment steps and results."
                        />
                      </div>

                      {/* Key Benefits */}
                      <div className="space-y-1">
                        <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Key Benefits (Comma separated)</label>
                        <textarea
                          rows={2}
                          value={serviceFormData.benefits}
                          onChange={(e) => setServiceFormData({ ...serviceFormData, benefits: e.target.value })}
                          className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold font-inter"
                          placeholder="e.g., Stimulates cellular metabolism, Restores deep dermis glow, Smooths fine wrinkles"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="bg-gold text-white font-inter text-3xs tracking-widest uppercase py-3.5 px-8 hover:bg-gold-dark transition-colors rounded-sm shadow-2xs font-semibold cursor-pointer"
                        >
                          {editingService ? 'Save Treatment Changes' : 'Publish Treatment'}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-beige/30 pb-3">
                      <div>
                        <h2 className="font-playfair text-xl text-charcoal font-light">Bespoke Skincare Treatments</h2>
                        <p className="font-cormorant text-xs text-charcoal/50">Manage duration, prices, and descriptions of facial rituals.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={openNewServiceForm}
                          className="inline-flex items-center space-x-1.5 bg-gold text-white font-inter text-3xs tracking-widest uppercase px-4 py-2.5 rounded-sm hover:bg-gold-dark transition-colors shadow-2xs font-semibold cursor-pointer"
                        >
                          <Plus size={10} />
                          <span>Create Service</span>
                        </button>
                        <Link
                          href="/services"
                          className="inline-flex items-center space-x-1.5 bg-charcoal text-white font-inter text-3xs tracking-widest uppercase px-4 py-2.5 rounded-sm hover:bg-black transition-colors shadow-2xs font-semibold"
                        >
                          <span>View Menu</span>
                        </Link>
                      </div>
                    </div>

                    {dbServices.length === 0 ? (
                      <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                        <Sparkles className="mx-auto text-beige/80 mb-3" size={24} />
                        <p className="font-cormorant text-lg text-charcoal/50">No treatments registered in catalog.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {dbServices.map(s => (
                          <div
                            key={s.id}
                            className="bg-cream/10 border border-beige/40 rounded-sm p-4 hover:shadow-md transition-all duration-500 flex flex-col justify-between group relative overflow-hidden"
                          >
                            <div className="space-y-4">
                              {/* Service Image */}
                              <div className="aspect-video bg-cream rounded-xs overflow-hidden relative border border-beige/20 shadow-3xs">
                                <img
                                  src={s.imageUrl || s.image_url || '/images/services/signature-facial.png'}
                                  alt={s.name}
                                  className="w-full h-full object-cover transition-transform duration-[1.2s] group-hover:scale-103"
                                />
                              </div>
                              
                              {/* Service Info */}
                              <div className="space-y-1">
                                <span className="font-inter text-[9px] text-charcoal/40 bg-white px-1.5 py-0.5 rounded-xs border border-beige/35 uppercase tracking-widest inline-block">
                                  {s.category}
                                </span>
                                <h4 className="font-playfair text-sm text-charcoal font-light leading-snug min-h-[2.5rem] line-clamp-2">
                                  {s.name}
                                </h4>
                              </div>
                            </div>

                            {/* Service Details */}
                            <div className="border-t border-beige/25 pt-3 mt-4 space-y-2 font-inter text-[10px] text-charcoal/60">
                              <div className="flex justify-between">
                                <span className="flex items-center">
                                  <Clock size={10} className="mr-1 text-gold" />
                                  Duration:
                                </span>
                                <span className="text-charcoal font-medium">{s.durationMinutes || s.duration_minutes} Mins</span>
                              </div>
                              <div className="flex justify-between items-baseline pt-1">
                                <span>Ritual Price:</span>
                                <span className="text-sm font-semibold text-charcoal">
                                  ${Number(s.price).toFixed(2)}
                                </span>
                              </div>
                            </div>

                            {/* Edit & Delete Actions */}
                            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-beige/20">
                              <button
                                onClick={() => openEditServiceForm(s)}
                                className="inline-flex items-center space-x-1.5 border border-beige text-charcoal font-inter text-[9px] tracking-widest uppercase px-3 py-1.5 rounded-xs hover:bg-cream transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteService(s.id)}
                                className="inline-flex items-center space-x-1.5 bg-rose text-charcoal border border-rose-300 font-inter text-[9px] tracking-widest uppercase px-3 py-1.5 rounded-xs hover:bg-rose-dark transition-colors cursor-pointer"
                              >
                                <Trash2 size={10} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* 4. Bookings Panel */}
            {!loading && activeTab === 'bookings' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">Sanctuary Appointments</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Keep track of upcoming facial rituals and consultations.</p>
                </div>

                {dbBookings.length === 0 ? (
                  <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                    <Calendar className="mx-auto text-beige/80 mb-3" size={24} />
                    <p className="font-cormorant text-lg text-charcoal/50">No bookings recorded.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dbBookings.map(b => (
                      <div key={b.id} className="border border-beige/40 p-5 rounded-sm bg-cream/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-inter text-xs font-bold text-charcoal">
                              {b.profiles?.first_name || 'Guest'} {b.profiles?.last_name || 'User'}
                            </span>
                            <span className="font-inter text-[9px] uppercase tracking-wider bg-white px-2 py-0.5 rounded-xs border border-beige/30 text-charcoal/50">
                              Registered User
                            </span>
                          </div>
                          
                          <p className="font-playfair text-base text-gold-dark font-light">
                            {b.services?.name}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-4 text-xs font-inter text-charcoal/50">
                            <span className="flex items-center">
                              <Calendar size={12} className="text-gold mr-1.5" />
                              {b.appointment_date}
                            </span>
                            <span className="flex items-center">
                              <Clock size={12} className="text-gold mr-1.5" />
                              {b.appointment_time}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <span className="font-inter text-[9px] font-bold tracking-wider uppercase px-2.5 py-1 border rounded-xs bg-emerald-50 text-emerald-800 border-emerald-200">
                            {b.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. Reviews Panel */}
            {!loading && activeTab === 'reviews' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">Reviews Moderation</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Approve or reject client testimonials before they display publicly.</p>
                </div>

                {dbReviews.length === 0 ? (
                  <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                    <MessageSquare className="mx-auto text-beige/80 mb-3" size={24} />
                    <p className="font-cormorant text-lg text-charcoal/50">No reviews pending moderation.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dbReviews.map(r => (
                      <div key={r.id} className="border border-beige/40 p-5 rounded-sm space-y-4 bg-cream/10">
                        <div className="flex justify-between items-center gap-2 border-b border-beige/25 pb-2">
                          <div className="space-y-1">
                            <span className="font-inter text-xs font-bold text-charcoal">{r.reviewer_name}</span>
                            <div className="flex text-gold space-x-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={10}
                                  fill={i < r.rating ? 'currentColor' : 'none'}
                                  className={i < r.rating ? 'text-gold' : 'text-beige'}
                                />
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className="font-inter text-[8px] uppercase tracking-wider bg-white px-2 py-0.5 rounded-xs border border-beige/30 text-charcoal/40">
                              Source: {r.source}
                            </span>
                            <span className={`font-inter text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 border rounded-xs ${
                              r.is_approved ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {r.is_approved ? 'Approved' : 'Pending'}
                            </span>
                          </div>
                        </div>

                        <p className="font-cormorant text-base italic text-charcoal/80 leading-relaxed">
                          "{r.comment}"
                        </p>

                        {!r.is_approved && (
                          <div className="flex gap-2 justify-end pt-3 border-t border-beige/25">
                            <button
                              onClick={() => handleRejectReview(r.id)}
                              className="border border-rose text-rose hover:bg-rose-50 font-inter text-4xs tracking-widest uppercase px-3 py-2 rounded-xs transition-colors cursor-pointer"
                            >
                              Reject & Delete
                            </button>
                            <button
                              onClick={() => handleApproveReview(r.id)}
                              className="bg-emerald-700 text-white font-inter text-4xs tracking-widest uppercase px-4 py-2 hover:bg-emerald-800 rounded-xs transition-colors cursor-pointer"
                            >
                              Approve Testimonial
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 6. Messages Panel */}
            {!loading && activeTab === 'messages' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">Client Inquiries</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Read forms submitted via the contact page.</p>
                </div>

                {dbMessages.length === 0 ? (
                  <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
                    <Mail className="mx-auto text-beige/80 mb-3" size={24} />
                    <p className="font-cormorant text-lg text-charcoal/50">No messages logged in inbox.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dbMessages.map(m => (
                      <div key={m.id} className="border border-beige/40 p-5 rounded-sm bg-cream/10 space-y-3">
                        <div className="flex justify-between border-b border-beige/25 pb-2 text-xs font-inter text-charcoal/60">
                          <div>
                            <span className="font-bold text-charcoal mr-2">{m.name}</span>
                            <span>&lt;{m.email}&gt;</span>
                          </div>
                          <span>
                            {m.created_at ? new Date(m.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' }) : ''}
                          </span>
                        </div>
                        
                        <div className="space-y-1 font-inter text-xs">
                          <p className="text-[10px] uppercase tracking-widest text-gold-dark font-semibold">
                            Subject: {m.subject}
                          </p>
                          <p className="text-charcoal/70 leading-relaxed bg-white border border-beige/25 p-4 rounded-xs font-cormorant text-base mt-2">
                            {m.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 7. Settings Panel */}
            {!loading && activeTab === 'settings' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border-b border-beige/30 pb-3">
                  <h2 className="font-playfair text-xl text-charcoal font-light">Sanctuary Operational Settings</h2>
                  <p className="font-cormorant text-xs text-charcoal/50">Adjust address, phone numbers, and operational configurations.</p>
                </div>

                <form className="space-y-5 font-inter text-xs max-w-xl">
                  <div className="space-y-1">
                    <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Business Identity</label>
                    <input
                      type="text"
                      value={businessSettings.name}
                      onChange={(e) => setBusinessSettings({ ...businessSettings, name: e.target.value })}
                      className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Sanctuary Phone Contact</label>
                    <input
                      type="text"
                      value={businessSettings.phone}
                      onChange={(e) => setBusinessSettings({ ...businessSettings, phone: e.target.value })}
                      className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-charcoal/50 uppercase tracking-widest text-[9px] font-bold block">Studio Physical Address</label>
                    <input
                      type="text"
                      value={businessSettings.address}
                      onChange={(e) => setBusinessSettings({ ...businessSettings, address: e.target.value })}
                      className="w-full px-3 py-2.5 border border-beige/65 rounded-sm focus:outline-none focus:border-gold"
                    />
                  </div>
                  
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => alert('Operational settings updated locally (Mock Sync Complete)')}
                      className="bg-gold text-white font-inter text-3xs tracking-widest uppercase py-3.5 px-8 hover:bg-gold-dark transition-colors rounded-sm shadow-2xs font-semibold cursor-pointer"
                    >
                      Save Settings Changes
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 8. Live Chat Panel */}
            {!loading && activeTab === 'chats' && (
              <AdminChatPanel adminId={user.id} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface Thread {
  appointment: {
    _id: string;
    appointmentDate: string;
    appointmentTime: string;
    serviceName: string;
    userId: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
      phone?: string;
    } | null;
  };
  lastMessage: {
    message: string;
    createdAt: string;
    senderRole: 'admin' | 'customer';
  } | null;
}

function AdminChatPanel({ adminId }: { adminId: string }) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string>('');
  const [loadingThreads, setLoadingThreads] = useState(true);

  const fetchThreads = async (showLoading = false) => {
    if (showLoading) setLoadingThreads(true);
    try {
      const res = await fetch('/api/chat?action=admin-threads');
      if (res.ok) {
        const data = await res.json();
        setThreads(data || []);
      }
    } catch (err) {
      console.error('Error fetching admin threads:', err);
    } finally {
      if (showLoading) setLoadingThreads(false);
    }
  };

  useEffect(() => {
    fetchThreads(true);
    const interval = setInterval(() => {
      fetchThreads(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const activeThread = threads.find((t) => t.appointment._id === selectedThreadId);

  return (
    <div className="space-y-6 animate-fade-in font-inter text-xs">
      <div className="border-b border-beige/30 pb-3">
        <h2 className="font-playfair text-xl text-charcoal font-light">Client Live Consultations</h2>
        <p className="font-cormorant text-xs text-charcoal/50">Manage active consultation threads associated with client bookings.</p>
      </div>

      {loadingThreads && threads.length === 0 ? (
        <div className="text-center py-16 text-charcoal/30 uppercase tracking-widest text-[10px]">
          Loading active chat threads...
        </div>
      ) : threads.length === 0 ? (
        <div className="text-center py-16 bg-cream/35 border border-beige/30 rounded-sm">
          <p className="font-cormorant text-lg text-charcoal/50">No consultation chats registered.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Thread List Sidebar */}
          <div className="md:col-span-4 space-y-2 max-h-[500px] overflow-y-auto pr-1">
            <span className="font-inter text-[9px] uppercase tracking-wider text-charcoal/40 font-bold block mb-1">
              Conversations ({threads.length})
            </span>
            {threads.map((t) => {
              const appt = t.appointment;
              const isSelected = appt._id === selectedThreadId;
              const clientName = appt.userId
                ? `${appt.userId.firstName} ${appt.userId.lastName}`
                : 'Guest Client';

              return (
                <button
                  key={appt._id}
                  onClick={() => setSelectedThreadId(appt._id)}
                  className={`w-full text-left p-3.5 rounded-sm border transition-all duration-300 flex flex-col space-y-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-charcoal border-charcoal text-white shadow-sm'
                      : 'bg-cream/30 hover:bg-cream border-beige/25 text-charcoal'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-semibold text-2xs tracking-wide uppercase">
                      {clientName}
                    </span>
                    <span className={`text-[8px] uppercase tracking-wider font-semibold ${isSelected ? 'text-gold' : 'text-gold-dark'}`}>
                      {appt.appointmentDate}
                    </span>
                  </div>
                  <span className={`text-3xs tracking-wide block ${isSelected ? 'text-white/60' : 'text-charcoal/50'}`}>
                    Concern: {appt.serviceName}
                  </span>
                  {t.lastMessage && (
                    <p className={`text-3xs line-clamp-1 border-t pt-1.5 mt-0.5 ${
                      isSelected ? 'text-white/50 border-white/10' : 'text-charcoal/40 border-beige/20'
                    }`}>
                      {t.lastMessage.senderRole === 'admin' ? 'Katrina: ' : 'Client: '}
                      {t.lastMessage.message}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Chat Panel */}
          <div className="md:col-span-8">
            {activeThread ? (
              <ChatBox
                appointmentId={activeThread.appointment._id}
                senderId={adminId}
                senderRole="admin"
                recipientName={
                  activeThread.appointment.userId
                    ? `${activeThread.appointment.userId.firstName} ${activeThread.appointment.userId.lastName}`
                    : 'Guest Client'
                }
              />
            ) : (
              <div className="h-[500px] border border-beige/30 border-dashed rounded-sm flex flex-col justify-center items-center text-center p-6 bg-cream/10">
                <span className="font-playfair text-sm italic text-charcoal/45">No consultation selected</span>
                <p className="font-cormorant text-xs text-charcoal/50 max-w-xs mt-1">
                  Select a client thread from the sidebar to start corresponding.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

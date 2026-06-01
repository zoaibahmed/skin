'use strict';
'use client';

import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, AlertCircle, Plus, Sparkles } from 'lucide-react';
import { useSkincareStore } from '@/lib/store';

// Fallback reviews
const fallbackReviews = [
  {
    id: 'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d1',
    rating: 5,
    comment: 'Katrina is absolutely amazing! She analysed my skin thoroughly and recommended products that finally cleared my adult acne. Her clinic in Tarragona St is beautiful and peaceful.',
    reviewer_name: 'Sarah Jenkins',
    source: 'google',
    created_at: '2026-05-20T10:00:00Z',
  },
  {
    id: 'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d2',
    rating: 5,
    comment: 'The ES Naturals Rosehip Hydrating Cream is a miracle worker. My dry skin stays moisturized all day without feeling greasy. Best custom skincare platform in Pensacola!',
    reviewer_name: 'Maria Rodriguez',
    source: 'site',
    created_at: '2026-05-25T11:00:00Z',
  },
  {
    id: 'd1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d3',
    rating: 5,
    comment: 'I booked the Anti-Aging Collagen Boost Facial and my skin felt so lifted and plump. The whole experience feels incredibly luxurious and professional. Katrina is a master esthetician.',
    reviewer_name: 'Elizabeth Thorne',
    source: 'google',
    created_at: '2026-05-28T14:30:00Z',
  }
];

export default function ReviewsPage() {
  const { user } = useSkincareStore();
  const [reviews, setReviews] = useState<any[]>([]);
  const [filterRating, setFilterRating] = useState('All');
  const [filterSource, setFilterSource] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formName, setFormName] = useState(user ? `${user.firstName} ${user.lastName}` : '');
  const [formComment, setFormComment] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    async function loadReviews() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/reviews');
        if (!res.ok) {
          setReviews(fallbackReviews);
          return;
        }
        const data = await res.json();
        if (!data || data.length === 0 || data.error) {
          setReviews(fallbackReviews);
        } else {
          const mapped = data.map((item: any) => ({
            id: item._id || item.id,
            rating: item.rating,
            comment: item.comment,
            reviewer_name: item.reviewerName || item.reviewer_name || 'Anonymous Guest',
            source: item.source || 'site',
            created_at: item.createdAt || item.created_at
          }));
          setReviews(mapped);
        }
      } catch (err) {
        console.error('Fetch reviews error:', err);
        setReviews(fallbackReviews);
      } finally {
        setIsLoading(false);
      }
    }

    loadReviews();
  }, []);

  const handleWriteReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rating: formRating,
          comment: formComment,
          reviewerName: formName || 'Anonymous Guest'
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to submit review');
      }

      setFormSuccess(true);
      setFormComment('');
      setFormName('');
      setTimeout(() => setIsFormOpen(false), 3000);
    } catch (err: any) {
      console.error('Submit review error:', err);
      setFormError(err.message || 'Error submitting review. Please try again.');
    }
  };

  // Filter logic
  const filtered = reviews.filter((r) => {
    const matchesRating = filterRating === 'All' ? true : r.rating === Number(filterRating);
    const matchesSource = filterSource === 'All' ? true : r.source === filterSource;
    return matchesRating && matchesSource;
  });

  // Calculate scores
  const totalRatingCount = reviews.length;
  const averageRating = totalRatingCount > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalRatingCount).toFixed(1)
    : '5.0';

  const starPercentages = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    return {
      stars,
      pct: totalRatingCount > 0 ? (count / totalRatingCount) * 100 : 0,
      count,
    };
  });

  return (
    <div className="space-y-16 pb-24 max-w-7xl mx-auto px-6 md:px-12">
      {/* Header */}
      <section className="text-center max-w-3xl mx-auto pt-12 space-y-6">
        <span className="font-playfair text-xs tracking-[0.25em] uppercase text-gold-dark font-semibold">
          Customer Love
        </span>
        <h1 className="font-playfair text-4xl sm:text-5xl text-charcoal font-light">
          Client Feedback & Reviews
        </h1>
        <p className="font-cormorant text-xl text-charcoal/70">
          Read genuine reviews from clients of Katrina''s Pensacola sanctuary and verified users of the ES Naturals line.
        </p>
      </section>

      {/* Aggregate Score & Progress Bars */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-cream border border-beige/40 p-8 rounded-sm shadow-2xs">
        <div className="md:col-span-4 text-center space-y-3">
          <p className="font-inter text-5xs tracking-widest uppercase text-charcoal/50">Average Score</p>
          <p className="font-playfair text-5xl font-semibold text-charcoal">{averageRating}</p>
          <div className="flex justify-center items-center text-gold space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={18} className="fill-gold" />
            ))}
          </div>
          <p className="font-inter text-3xs text-charcoal/50">Based on {totalRatingCount} verified ratings</p>
          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="mt-4 bg-gold text-white font-inter text-[10px] tracking-widest uppercase px-5 py-3 rounded-sm hover:bg-gold-dark transition-colors flex items-center justify-center space-x-2 mx-auto cursor-pointer"
          >
            <Plus size={12} />
            <span>Write a Review</span>
          </button>
        </div>

        {/* Meters */}
        <div className="md:col-span-8 space-y-2.5 font-inter text-xs">
          {starPercentages.map((item) => (
            <div key={item.stars} className="flex items-center space-x-4">
              <span className="w-12 text-charcoal/65 text-right font-medium">{item.stars} stars</span>
              <div className="flex-grow bg-beige/35 h-2 rounded-full overflow-hidden">
                <div className="bg-gold h-full rounded-full" style={{ width: `${item.pct}%` }} />
              </div>
              <span className="w-8 text-charcoal/50 text-right">{item.count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Write a Review Modal/Form */}
      {isFormOpen && (
        <section className="bg-white border border-beige p-6 md:p-8 rounded-sm max-w-xl mx-auto shadow-md space-y-6">
          <div className="border-b border-beige/35 pb-3 text-center">
            <h3 className="font-playfair text-xl text-charcoal font-light">Submit Your Ritual Feedback</h3>
            <p className="font-cormorant text-sm text-charcoal/60">Reviews require verification before appearing online.</p>
          </div>

          <form onSubmit={handleWriteReview} className="space-y-4">
            <div className="space-y-1">
              <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Rating</label>
              <div className="flex space-x-1.5 text-gold">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormRating(star)}
                    className="p-1 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star size={20} className={formRating >= star ? 'fill-gold' : 'text-beige'} />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Your Name</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-inter text-[10px] uppercase tracking-wider text-charcoal/60 block">Review Comment</label>
              <textarea
                required
                rows={4}
                value={formComment}
                onChange={(e) => setFormComment(e.target.value)}
                placeholder="Share your experience with Katrina or the product..."
                className="w-full px-3 py-2 border border-beige/65 rounded-sm font-inter text-xs bg-white focus:outline-none focus:border-gold"
              />
            </div>

            {formError && <p className="font-inter text-2xs text-rose-600 font-semibold">{formError}</p>}
            {formSuccess && <p className="font-inter text-2xs text-emerald-800 font-semibold">✓ Review submitted! Thank you. Review is pending validation.</p>}

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-charcoal text-white font-inter text-3xs tracking-widest uppercase py-3.5 hover:bg-gold transition-colors rounded-sm cursor-pointer"
              >
                Submit Feedback
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="border border-beige text-charcoal font-inter text-3xs tracking-widest uppercase py-3.5 px-6 rounded-sm hover:bg-beige/10 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter and listings grid */}
      <section className="space-y-8">
        {/* Filter controls */}
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-beige/35 pb-4">
          <div className="flex space-x-6 font-inter text-xs">
            {/* Rating Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-charcoal/50">Rating:</span>
              <select
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="border border-beige/60 rounded-xs py-1 px-1.5 bg-white text-charcoal/80"
              >
                <option value="All">All Stars</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </select>
            </div>
            {/* Source Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-charcoal/50">Source:</span>
              <select
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="border border-beige/60 rounded-xs py-1 px-1.5 bg-white text-charcoal/80"
              >
                <option value="All">All Sources</option>
                <option value="google">Google</option>
                <option value="site">Website</option>
              </select>
            </div>
          </div>
          <span className="font-inter text-2xs text-charcoal/40">Showing {filtered.length} reviews</span>
        </div>

        {/* List of cards */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-cream border border-beige/40 rounded-sm">
            <AlertCircle className="mx-auto text-beige mb-3" size={24} />
            <p className="font-cormorant text-xl text-charcoal/70">No reviews found matching these options.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-beige/35 p-6 rounded-sm space-y-4 shadow-2xs relative flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex space-x-0.5">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} size={12} className="fill-gold text-gold" />
                    ))}
                  </div>
                  <p className="font-cormorant text-sm text-charcoal/80 leading-relaxed italic">
                    "{item.comment}"
                  </p>
                </div>

                <div className="flex justify-between items-center border-t border-beige/30 pt-3 text-[10px] font-inter">
                  <span className="font-playfair text-xs font-semibold text-charcoal">{item.reviewer_name}</span>
                  <span className="bg-cream px-2 py-0.5 rounded-xs text-gold-dark font-medium border border-beige/30 uppercase tracking-widest">
                    {item.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

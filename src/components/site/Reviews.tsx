import React, { useState } from 'react';
import { CalendarDays, ExternalLink, MapPin, ShoppingBag, Star } from 'lucide-react';
import { getGoogleDirectionsUrl, getGoogleReviewsUrl } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { ReserveTableModal } from './ReserveTableModal';

function GoogleMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.18 7.18 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface ReviewsSectionProps {
  limit?: number;
}

export function ReviewsSection({ limit }: ReviewsSectionProps) {
  const { reviews, menuItems, submitReview, settings, navigate } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [dish, setDish] = useState(menuItems[0]?.name ?? 'Special Fiyel Tibs');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visible = limit ? reviews.slice(0, limit) : reviews;
  const average =
    reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, reviews.length);

  const googleReviewsUrl = getGoogleReviewsUrl(settings.restaurantName);
  const directionsUrl = getGoogleDirectionsUrl(settings.address);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (author.trim().length < 2 || comment.trim().length < 6) {
      setFormError('Please enter your name and a brief review (at least 6 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({ author, rating, dish, comment });
      setAuthor('');
      setComment('');
      setRating(5);
      setShowForm(false);
    } catch {
      setFormError('Could not save your review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Section Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Google reviews &amp; testimonials
          </p>
          <h2 className="mt-2 text-4xl font-bold text-brown md:text-5xl">
            Trusted by Hawassa diners
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            See what guests love about our Fiyel Tibs, Kurt, and Ina Kitfo at{' '}
            <strong className="font-semibold text-brown">{settings.address}</strong>, or leave us a
            review on Google Maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-brown shadow-card border border-line-gold transition-colors hover:bg-gold-soft"
          >
            <GoogleMark className="h-4 w-4" />
            <span>Review on Google</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setShowForm((p) => !p)}
            className="inline-flex min-h-[44px] whitespace-nowrap rounded-full border border-brown bg-transparent px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
          >
            {showForm ? 'Cancel' : 'Write a Testimonial'}
          </button>
        </div>
      </div>

      {/* Google Reviews Summary Strip */}
      <div className="mb-10 flex flex-col justify-between gap-6 rounded-3xl border border-line-gold bg-surface p-6 shadow-card md:flex-row md:items-center md:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-surface-soft">
            <GoogleMark className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">
              Google Maps · {settings.address}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <span className="font-display text-3xl font-bold tabular-nums text-brown">
                {average.toFixed(1)}
              </span>
              <div className="flex items-center gap-0.5" aria-label={`${average.toFixed(1)} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      n <= Math.round(average) ? 'fill-gold text-gold' : 'text-beige'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                Based on {reviews.length} guest {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>
        </div>

        <a
          href={googleReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brown px-5 py-2 text-xs font-semibold text-background transition-colors hover:bg-brown-light"
        >
          <span>View on Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        </a>
      </div>

      {/* Write a Testimonial Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-3xl border border-line-gold bg-surface p-6 shadow-card md:p-8"
        >
          <h3 className="text-2xl font-bold text-brown">Share your experience</h3>

          {formError && (
            <p className="mt-4 rounded-xl border border-crimson/30 bg-crimson/10 px-4 py-2 text-sm text-crimson">
              {formError}
            </p>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="tf-rev-name" className="block text-xs font-semibold text-foreground">
                Your name
              </label>
              <input
                id="tf-rev-name"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Samuel T."
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="tf-rev-dish" className="block text-xs font-semibold text-foreground">
                Dish ordered
              </label>
              <select
                id="tf-rev-dish"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <span className="block text-xs font-semibold text-foreground">Rating</span>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`Rate ${value} out of 5`}
                  className="p-1 text-gold"
                >
                  <Star
                    className={`h-5 w-5 ${
                      value <= rating ? 'fill-gold text-gold' : 'text-beige'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="tf-rev-comment" className="block text-xs font-semibold text-foreground">
              Your testimonial
            </label>
            <textarea
              id="tf-rev-comment"
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell future guests about our Fiyel Tibs, Kurt, Kitfo, and service..."
              className="mt-1.5 w-full rounded-xl border border-line-gold bg-background p-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Testimonial'}
          </button>
        </form>
      )}

      {/* Customer Testimonials Grid */}
      <div className="grid gap-7 md:grid-cols-3 lg:gap-8">
        {visible.map((rev) => (
          <article
            key={rev.id}
            className="flex flex-col rounded-3xl border border-line-gold bg-surface p-7 shadow-card"
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      n <= rev.rating ? 'fill-gold text-gold' : 'text-beige'
                    }`}
                  />
                ))}
              </div>
              <span>{rev.dateLabel}</span>
            </div>

            <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
              “{rev.comment}”
            </p>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <div>
                <p className="font-semibold text-brown">{rev.author}</p>
                <p className="mt-0.5 text-xs font-medium text-gold">{rev.dish}</p>
              </div>
              <span className="text-[11px] font-medium text-muted-foreground">Verified Guest</span>
            </div>
          </article>
        ))}
      </div>

      {/* Clear Conversion CTA Banner */}
      <div className="mt-12 rounded-3xl border border-gold/40 bg-brown px-6 py-8 text-background shadow-card md:px-10 md:py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-soft">
              Visit {settings.restaurantName}
            </p>
            <h3 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
              Ready for sizzling Fiyel Tibs tonight?
            </h3>
            <p className="mt-2 text-sm text-background/85">
              Find us at <span className="font-semibold text-gold-soft">{settings.address}</span> ·{' '}
              {settings.hours}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('order')}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Order Now</span>
            </button>

            <button
              type="button"
              onClick={() => setReserveOpen(true)}
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full border border-white/75 bg-transparent px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-brown"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              <span>Reserve a Table</span>
            </button>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full border border-gold/50 bg-brown-deep/40 px-5 py-2.5 text-sm font-semibold text-gold-soft transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Get Directions</span>
            </a>
          </div>
        </div>
      </div>

      <ReserveTableModal open={reserveOpen} onClose={() => setReserveOpen(false)} />
    </div>
  );
}

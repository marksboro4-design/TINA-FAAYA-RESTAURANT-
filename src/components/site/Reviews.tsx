import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

interface ReviewsSectionProps {
  limit?: number;
}

export function ReviewsSection({ limit }: ReviewsSectionProps) {
  const { reviews, menuItems, submitReview } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [dish, setDish] = useState(menuItems[0]?.name ?? 'Special Kurt');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visible = limit ? reviews.slice(0, limit) : reviews;
  const average =
    reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, reviews.length);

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
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Guest reviews
          </p>
          <h2 className="mt-2 text-4xl font-bold text-brown md:text-5xl">
            Loved by our guests
          </h2>
          <p className="mt-2 text-sm tabular-nums text-muted-foreground">
            {average.toFixed(1)} average rating from {reviews.length} reviews
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          className="inline-flex min-h-[42px] self-start whitespace-nowrap rounded-full border border-brown bg-transparent px-5 py-2 text-sm font-semibold text-brown transition-colors hover:bg-brown hover:text-background sm:self-auto"
        >
          {showForm ? 'Cancel' : 'Write a review'}
        </button>
      </div>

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
              Your review
            </label>
            <textarea
              id="tf-rev-comment"
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell future guests about our Kurt, Kitfo, and service..."
              className="mt-1.5 w-full rounded-xl border border-line-gold bg-background p-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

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

            <div className="mt-6 border-t border-line pt-4">
              <p className="font-semibold text-brown">{rev.author}</p>
              <p className="mt-0.5 text-xs font-medium text-gold">{rev.dish}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

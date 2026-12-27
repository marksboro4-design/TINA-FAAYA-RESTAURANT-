import React, { useState } from 'react';
import { CheckCircle2, ChefHat, MessageCircle, Send } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export function FoodRequestSection() {
  const { submitFoodRequest, settings } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [requestedFood, setRequestedFood] = useState('');
  const [quantity, setQuantity] = useState('1 person');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    customerName: string;
    requestedFood: string;
    quantity: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (customerName.trim().length < 2 || phone.trim().length < 6) {
      setError('Please enter your name and a valid phone number.');
      return;
    }
    if (requestedFood.trim().length < 3) {
      setError('Please describe the special dish you would like to request.');
      return;
    }
    if (!quantity.trim()) {
      setError('Please enter the quantity or number of people.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFoodRequest({
        customerName,
        phone,
        requestedFood,
        quantity,
        notes,
      });
      setSubmitted({
        customerName: customerName.trim(),
        requestedFood: requestedFood.trim(),
        quantity: quantity.trim(),
      });
      setCustomerName('');
      setPhone('');
      setRequestedFood('');
      setQuantity('1 person');
      setNotes('');
    } catch {
      setError('Could not submit your request right now. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="special-request"
      className="scroll-mt-24 rounded-3xl border border-line-gold bg-surface p-8 shadow-card md:p-10"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brown text-gold">
            <ChefHat className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Custom orders
          </p>
          <h2 className="mt-2 text-3xl font-bold text-brown md:text-4xl">
            Can&apos;t find what you want?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Request a special dish for yourself, a family gathering, or a celebration. Our chefs
            review every custom request and contact you directly to confirm availability, price, and
            preparation time.
          </p>
          <div className="mt-6 rounded-2xl border border-line bg-surface-soft p-4 text-xs leading-relaxed text-brown">
            <p className="font-semibold">Popular custom requests:</p>
            <p className="mt-1 text-muted-foreground">
              &ldquo;Special goat meat dish for 5 people&rdquo;, &ldquo;Whole mesob family feast&rdquo;,
              or &ldquo;Mild vegetarian platter without butter.&rdquo;
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-50 p-6 text-emerald-950">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-2xl font-bold text-emerald-950">
                    Request received, {submitted.customerName}!
                  </h3>
                  <p className="mt-1 text-sm text-emerald-900">
                    We&apos;ve saved your request for <strong>{submitted.requestedFood}</strong> (
                    {submitted.quantity}). Our restaurant manager will call or message you shortly.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                        `Hello Tina Faaya Restaurant! I submitted a special dish request: ${submitted.requestedFood} (${submitted.quantity}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Follow up on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      className="inline-flex min-h-[40px] items-center rounded-full border border-emerald-700/30 bg-white px-5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      Submit another request
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-xl border border-crimson/35 bg-crimson/10 px-4 py-3 text-sm text-crimson">
                  {error}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="req-name" className="block text-xs font-semibold text-foreground">
                    Your name *
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Abebe Kebede"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 text-sm text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="req-phone" className="block text-xs font-semibold text-foreground">
                    Phone number *
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09XXXXXXXX"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="req-food" className="block text-xs font-semibold text-foreground">
                    Requested dish *
                  </label>
                  <input
                    id="req-food"
                    type="text"
                    required
                    value={requestedFood}
                    onChange={(e) => setRequestedFood(e.target.value)}
                    placeholder="Special goat meat dish for 5 people"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 text-sm text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="req-qty" className="block text-xs font-semibold text-foreground">
                    Quantity / People *
                  </label>
                  <input
                    id="req-qty"
                    type="text"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="5 people"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-4 text-sm text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="req-notes" className="block text-xs font-semibold text-foreground">
                  Additional notes (optional)
                </label>
                <textarea
                  id="req-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Spice preference, preferred pickup/delivery time, dietary notes..."
                  className="mt-1.5 w-full rounded-xl border border-line-gold bg-background px-4 py-3 text-sm text-foreground focus:border-brown focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Submitting request...' : 'Submit Request'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

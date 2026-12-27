import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, MessageCircle, Phone, Users, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

interface ReserveTableModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReserveTableModal({ open, onClose }: ReserveTableModalProps) {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState('4');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  if (!open) return null;

  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const summaryMessage = `Hello ${settings.restaurantName}! I would like to reserve a table:\n• Name: ${name.trim()}\n• Phone: ${phone.trim()}\n• Date: ${date}\n• Time: ${time}\n• Guests: ${guests}${notes.trim() ? `\n• Notes: ${notes.trim()}` : ''}`;
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(summaryMessage)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setConfirmed(true);
  };

  const handleResetAndClose = () => {
    setConfirmed(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-table-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-brown-deep/75 p-4 backdrop-blur-sm"
      onClick={handleResetAndClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line-gold bg-surface shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-line bg-brown px-6 py-5 text-background">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
              Table reservation
            </p>
            <h2
              id="reserve-table-title"
              className="mt-1 font-display text-3xl font-bold text-white"
            >
              Reserve a Table
            </h2>
            <p className="mt-1 text-xs text-background/80">
              {settings.restaurantName} · {settings.address}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close reservation dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmed ? (
          <div className="p-6 md:p-8">
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-2xl font-bold text-emerald-950">
                    Almost done, {name}!
                  </h3>
                  <p className="mt-1 text-sm text-emerald-900">
                    Send your table request on WhatsApp or call us directly so our host can confirm
                    your seating for <strong className="tabular-nums">{guests}</strong> guests on{' '}
                    <strong className="tabular-nums">{date}</strong> at{' '}
                    <strong className="tabular-nums">{time}</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-brown px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Restaurant</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setConfirmed(false)}
              className="mt-4 w-full text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-brown hover:underline"
            >
              Edit reservation details
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6 md:p-8">
            {error && (
              <p className="rounded-xl border border-crimson/30 bg-crimson/10 px-4 py-2 text-xs text-crimson">
                {error}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="res-name" className="block text-xs font-semibold text-foreground">
                  Full name
                </label>
                <input
                  id="res-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dawit Kebede"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="res-phone" className="block text-xs font-semibold text-foreground">
                  Phone number
                </label>
                <input
                  id="res-phone"
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0911 234 567"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="res-date" className="block text-xs font-semibold text-foreground">
                  Date
                </label>
                <input
                  id="res-date"
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="res-time" className="block text-xs font-semibold text-foreground">
                  Time
                </label>
                <input
                  id="res-time"
                  required
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="res-guests" className="block text-xs font-semibold text-foreground">
                  Guests
                </label>
                <select
                  id="res-guests"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                >
                  {['1', '2', '3', '4', '5', '6', '8', '10', '12+'].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === '1' ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="res-notes" className="block text-xs font-semibold text-foreground">
                Special request <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="res-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Family table, prepare Special Fiyel Tibs platter upon arrival"
                className="mt-1.5 w-full rounded-xl border border-line-gold bg-background p-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>{settings.hours}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Groups welcome</span>
              </span>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
            >
              Continue to Confirm Reservation
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { getGoogleDirectionsUrl, LOCATION_COORDS } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';
import { ReserveTableModal } from './ReserveTableModal';

export function GallerySection() {
  const { gallery } = useStore();

  return (
    <div>
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Gallery
        </p>
        <h2 className="mt-2 text-4xl font-bold text-brown md:text-5xl">
          Flavors &amp; atmosphere
        </h2>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {gallery.map((item) => (
          <figure
            key={item.id}
            className="group overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover"
          >
            <div className="aspect-[4/3] overflow-hidden bg-surface-soft">
              <FoodPlateVisual
                src={item.imageUrl}
                alt={item.title}
                title={item.title}
                category={item.category}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
            </div>
            <figcaption className="p-5">
              <p className="text-xs font-semibold text-gold">{item.category}</p>
              <p className="mt-1 font-display text-xl font-bold text-brown">{item.title}</p>
              {item.caption && (
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.caption}
                </p>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function ContactSection() {
  const { settings } = useStore();
  const [reserveOpen, setReserveOpen] = useState(false);
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello Habtish Fiyel Tibs! I would like to place an order.'
  )}`;
  const mapQuery = encodeURIComponent(`${LOCATION_COORDS.lat},${LOCATION_COORDS.lng}`);
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const mapOpenUrl = getGoogleDirectionsUrl(settings.address);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-3xl border border-line-gold bg-surface p-8 shadow-card lg:col-span-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Location &amp; contact
          </p>
          <h2 className="mt-3 text-4xl font-bold text-brown md:text-5xl">
            Visit us today
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Join us for sizzling Fiyel Tibs, fresh Kurt, Ina Kitfo, and traditional Ethiopian
            hospitality, or message us directly on WhatsApp for fast pickup and delivery.
          </p>

          <dl className="mt-7 space-y-4 border-t border-line pt-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-brown">Location</dt>
                <dd className="mt-0.5 text-muted-foreground">{settings.address}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-brown">Phone</dt>
                <dd className="mt-0.5 tabular-nums text-muted-foreground">{settings.phone}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-brown">Email</dt>
                <dd className="mt-0.5 text-muted-foreground">{settings.email}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-brown">Hours</dt>
                <dd className="mt-0.5 text-muted-foreground">{settings.hours}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Order on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setReserveOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>Reserve a Table</span>
          </button>

          <a
            href={mapOpenUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-brown px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Get Directions</span>
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card lg:col-span-7">
        <iframe
          title="Habtish Fiyel Tibs Map — 2FWG+RMP, Hawassa"
          src={mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[380px] w-full border-0 lg:h-full lg:min-h-[460px]"
        />
      </div>

      <ReserveTableModal open={reserveOpen} onClose={() => setReserveOpen(false)} />
    </div>
  );
}

export function Footer() {
  const { navigate, settings, isAdmin } = useStore();

  return (
    <footer className="bg-brown text-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 text-sm md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <p className="font-display text-2xl font-bold text-gold">{settings.restaurantName}</p>
          <p className="mt-1 text-xs text-background/80">
            {settings.tagline} · {settings.address}
          </p>
        </div>

        <nav className="flex flex-wrap gap-6 text-background/90" aria-label="Footer navigation">
          <button type="button" onClick={() => navigate('home', 'home')} className="hover:text-gold">
            Home
          </button>
          <button type="button" onClick={() => navigate('menu')} className="hover:text-gold">
            Menu
          </button>
          <button type="button" onClick={() => navigate('home', 'about')} className="hover:text-gold">
            About
          </button>
          <button type="button" onClick={() => navigate('order')} className="hover:text-gold">
            Order Online
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? 'admin' : 'admin-login')}
            className="text-gold hover:underline"
          >
            {isAdmin ? 'Admin Dashboard' : 'Admin Login'}
          </button>
        </nav>

        <p className="text-xs text-background/70">
          © {new Date().getFullYear()} {settings.restaurantName}
        </p>
      </div>
    </footer>
  );
}

import { useState } from 'react';
import {
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  X,
} from 'lucide-react';
import {
  SOCIAL_HIGHLIGHTS,
  SOCIAL_LINKS,
  SocialHighlightItem,
} from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V9.04a6.34 6.34 0 0 0-.96-.08A6.34 6.34 0 0 0 3.15 15.3 6.34 6.34 0 0 0 9.49 21.6a6.34 6.34 0 0 0 6.34-6.3V8.76a8.28 8.28 0 0 0 4.76 1.5V6.82a4.83 4.83 0 0 1-1-.13z" />
    </svg>
  );
}

function PlatformIcon({
  platform,
  className = 'h-4 w-4',
}: {
  platform: SocialHighlightItem['platform'];
  className?: string;
}) {
  if (platform === 'TikTok') return <TikTokIcon className={className} />;
  if (platform === 'Instagram') return <Instagram className={className} />;
  return <Facebook className={className} />;
}

export function GallerySection() {
  const { gallery } = useStore();
  const [activeSocial, setActiveSocial] = useState<SocialHighlightItem | null>(null);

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

      {/* As Seen on Social Media */}
      <div className="mt-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Social highlights
            </p>
            <h3 className="mt-2 text-3xl font-bold text-brown md:text-4xl">
              Follow &amp; watch us online
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
            >
              <TikTokIcon className="h-3.5 w-3.5" />
              <span>TikTok</span>
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>Instagram</span>
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-gold bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
            >
              <Facebook className="h-3.5 w-3.5" />
              <span>Facebook</span>
            </a>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SOCIAL_HIGHLIGHTS.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover"
            >
              <button
                type="button"
                onClick={() => setActiveSocial(item)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-brown-deep text-left"
                aria-label={`Preview ${item.platform}: ${item.title}`}
              >
                <FoodPlateVisual
                  src={item.previewImage}
                  alt={item.title}
                  title={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brown-deep/70 via-brown-deep/20 to-transparent" />
                <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brown-deep/80 px-3 py-1 text-xs font-semibold text-gold-soft backdrop-blur-sm">
                  <PlatformIcon platform={item.platform} className="h-3.5 w-3.5" />
                  <span>{item.platform}</span>
                </div>
                <span className="absolute bottom-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-gold text-gold-foreground shadow-gold transition-transform group-hover:scale-105">
                  <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs font-semibold text-gold">{item.handle}</p>
                  <h4 className="mt-1 font-display text-2xl font-bold text-brown">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.caption}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveSocial(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-surface-soft px-4 py-1.5 text-xs font-semibold text-brown transition-colors hover:bg-beige"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Preview Post</span>
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
                  >
                    <span>{item.ctaLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Embedded Social Preview Modal */}
      {activeSocial && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSocial.platform} post preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brown-deep/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveSocial(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line bg-brown px-6 py-4 text-background">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-gold-foreground">
                  <PlatformIcon platform={activeSocial.platform} className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold leading-tight text-white">
                    {activeSocial.title}
                  </p>
                  <p className="text-xs text-gold-soft">{activeSocial.platform}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setActiveSocial(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-background p-4">
              <iframe
                title={`${activeSocial.platform} — ${activeSocial.title}`}
                src={activeSocial.embedUrl}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                className={`w-full rounded-2xl border border-line bg-white ${
                  activeSocial.platform === 'TikTok'
                    ? 'h-[580px]'
                    : activeSocial.platform === 'Instagram'
                      ? 'h-[540px]'
                      : 'h-[480px]'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-6 py-4">
              <p className="text-xs text-muted-foreground">
                If the embed doesn&apos;t load in your browser, open it directly below.
              </p>
              <a
                href={activeSocial.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-5 py-2 text-xs font-bold text-gold-foreground shadow-gold hover:bg-gold-hover"
              >
                <span>{activeSocial.ctaLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ContactSection() {
  const { settings } = useStore();
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello Tina Faaya Restaurant! I would like to place an order.'
  )}`;
  const mapQuery = encodeURIComponent(settings.address || 'Hawassa, Ethiopia');
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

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
            Join us for fresh Kurt, Ina Kitfo, and traditional Ethiopian hospitality, or message
            us directly on WhatsApp for fast pickup and delivery.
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

        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Order on WhatsApp</span>
            </a>

            <a
              href={mapOpenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-brown px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-brown hover:text-background"
            >
              <span>Directions</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-gold text-brown transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-gold text-brown transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              title="TikTok"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-gold text-brown transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <TikTokIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card lg:col-span-7">
        <iframe
          title="Tina Faaya Restaurant Map"
          src={mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[380px] w-full border-0 lg:h-full lg:min-h-[460px]"
        />
      </div>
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

        <div className="flex flex-col items-start gap-3 md:items-end">
          <div className="flex items-center gap-2.5">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-background/90 transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-background/90 transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              title="TikTok"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-background/90 transition-colors hover:bg-gold hover:text-gold-foreground"
            >
              <TikTokIcon className="h-4 w-4" />
            </a>
          </div>
          <p className="text-xs text-background/70">
            © {new Date().getFullYear()} {settings.restaurantName}
          </p>
        </div>
      </div>
    </footer>
  );
}

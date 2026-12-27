import { useState } from 'react';
import { ArrowRight, CalendarDays, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';
import { FOOD_IMAGES, getGoogleDirectionsUrl } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from '@/src/components/site/FoodPlateVisual';
import { MenuGrid } from '@/src/components/site/MenuGrid';
import { AboutSection } from '@/src/components/site/About';
import { ReviewsSection } from '@/src/components/site/Reviews';
import { ContactSection, GallerySection } from '@/src/components/site/HomeExtras';
import { ReserveTableModal } from '@/src/components/site/ReserveTableModal';

export function HomePage() {
  const { navigate, settings, menuItems } = useStore();
  const [reserveOpen, setReserveOpen] = useState(false);
  const extraCount = Math.max(0, menuItems.length - menuItems.filter((m) => m.isFeatured).slice(0, 6).length);
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello Habtish Fiyel Tibs! I would like to order Fiyel Tibs, Kurt, or Ina Kitfo.'
  )}`;
  const directionsUrl = getGoogleDirectionsUrl(settings.address);

  return (
    <div className="bg-background">
      {/* Warm Sunlit Hero Section */}
      <section
        id="home"
        className="relative isolate flex min-h-[88vh] items-center overflow-hidden pt-20"
      >
        <FoodPlateVisual
          src={FOOD_IMAGES.heroFeast}
          alt="Abundant Ethiopian dining table feast with Fiyel Tibs, Kurt, Kitfo, ayib, gomen, and jebena coffee at Habtish Fiyel Tibs"
          title="Habtish Fiyel Tibs"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="hero-warm-scrim absolute inset-0 -z-10" />

        <div className="mx-auto w-full max-w-7xl px-4 py-20 md:px-6 md:py-28">
          <div className="max-w-2xl animate-rise-in">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-soft drop-shadow-sm">
              Habtish Fiyel Tibs · ፍየል ጥብስ
            </p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.02] text-white drop-shadow-[0_2px_18px_rgba(30,15,8,0.45)] md:text-7xl">
              Authentic Ethiopian Taste &amp; Hospitality
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-background/95 drop-shadow-[0_1px_10px_rgba(30,15,8,0.4)]">
              Celebrate traditional flavors crafted fresh every day — Special Fiyel Tibs, prime
              Kurt, Ina Kitfo, and classic Ethiopian dishes ready for dine-in, pickup, or delivery.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('order')}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-gold px-7 py-3 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Order Now</span>
              </button>

              <button
                type="button"
                onClick={() => setReserveOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-white/80 bg-brown-deep/45 px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-brown"
              >
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <span>Reserve a Table</span>
              </button>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-gold/65 bg-brown-deep/45 px-6 py-3 text-sm font-semibold text-gold-soft backdrop-blur-sm transition-colors hover:bg-gold hover:text-gold-foreground"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-5 text-sm font-medium text-background/95">
              <span>{settings.address}</span>
              <span aria-hidden="true" className="text-gold-soft">·</span>
              <span>Telebirr · CBE Birr · Cash</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-gold-soft underline-offset-4 hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Menu / Chef's Special Section */}
      <section id="menu" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 md:px-6">
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Chef&apos;s Special
            </p>
            <h2 className="mt-2 text-4xl font-bold text-brown md:text-5xl">
              Featured Menu
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Our signature Fiyel Tibs, Kurt, Ina Kitfo, sizzling Beef Tibs, Doro Wot, and clay-pot
              Shiro—prepared fresh every day. Explore our full menu for breakfast, meat dishes,
              fasting platters, and drinks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brown transition-colors hover:text-gold"
          >
            <span>More Menu</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <MenuGrid featuredOnly showFilters={false} limit={6} />

        <div className="mt-12 flex flex-col items-center justify-center gap-4 text-center sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="inline-flex min-h-[50px] items-center gap-2 whitespace-nowrap rounded-full bg-brown px-8 py-3 text-sm font-semibold text-background shadow-card transition-colors hover:bg-brown-light"
          >
            <span>
              View More Menu{extraCount > 0 ? ` (+${extraCount} more dishes)` : ''}
            </span>
            <ArrowRight className="h-4 w-4 text-gold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => navigate('menu', 'special-request')}
            className="inline-flex min-h-[50px] items-center gap-2 whitespace-nowrap rounded-full border border-line-gold bg-surface px-7 py-3 text-sm font-semibold text-brown transition-colors hover:bg-gold-soft"
          >
            <span>Request a Special Dish</span>
          </button>
        </div>
      </section>

      {/* Soft Beige Rhythm Band: About Story */}
      <section id="about" className="scroll-mt-24 bg-surface-soft py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <AboutSection />
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 md:px-6">
        <GallerySection />
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="scroll-mt-24 bg-surface-soft py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ReviewsSection limit={3} />
        </div>
      </section>

      {/* Contact & Google Map Section */}
      <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 md:px-6">
        <ContactSection />
      </section>

      <ReserveTableModal open={reserveOpen} onClose={() => setReserveOpen(false)} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export function Header() {
  const { route, navigate, cartCount, openBag, isAdmin } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = route === 'home' && !scrolled && !mobileOpen;

  const navLinks: { label: string; action: () => void; active?: boolean }[] = [
    { label: 'Home', action: () => navigate('home', 'home'), active: route === 'home' },
    { label: 'Menu', action: () => navigate('menu'), active: route === 'menu' },
    { label: 'About', action: () => navigate('home', 'about') },
    { label: 'Order Online', action: () => navigate('order'), active: route === 'order' },
    { label: 'Contact', action: () => navigate('home', 'contact') },
  ];

  const handleMobileNav = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-brown-deep/75 to-transparent border-b border-transparent'
          : 'bg-brown border-b border-gold/30 shadow-md'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 md:px-6">
        {/* Left: Tina Faaya Restaurant Brand */}
        <button
          type="button"
          onClick={() => navigate('home', 'home')}
          className="shrink-0 whitespace-nowrap font-display text-[28px] font-bold tracking-tight text-background transition-colors hover:text-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded md:text-[36px]"
        >
          Tina Faaya <span className="text-gold">Restaurant</span>
        </button>

        {/* Center: Clean evenly spaced bold navigation */}
        <nav className="hidden items-center gap-10 lg:flex xl:gap-12" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={link.action}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-bold transition-colors hover:text-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded ${
                link.active ? 'text-gold' : 'text-background/95'
              }`}
            >
              {link.label}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-gold transition-opacity duration-200 ${
                  link.active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Right: Order Now gold button + Admin button */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => (cartCount > 0 ? openBag() : navigate('order'))}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>{cartCount > 0 ? `Order (${cartCount})` : 'Order Now'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(isAdmin ? 'admin' : 'admin-login')}
            className="hidden min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/50 px-4 py-2 text-xs font-medium text-background transition-colors hover:bg-gold/15 sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{isAdmin ? 'Dashboard' : 'Admin'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 text-background lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          className="border-t border-gold/25 bg-brown px-4 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => handleMobileNav(link.action)}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-base font-bold text-background hover:bg-brown-light/40"
              >
                <span>{link.label}</span>
                {link.active && <span className="text-xs text-gold">Active</span>}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleMobileNav(() => navigate(isAdmin ? 'admin' : 'admin-login'))}
              className="mt-2 flex min-h-[44px] items-center gap-2 rounded-lg border border-gold/40 px-3 text-left text-base font-medium text-gold hover:bg-brown-light/40"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isAdmin ? 'Admin Dashboard' : 'Admin Login'}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

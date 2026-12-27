import { ArrowRight, ChefHat, ShoppingBag } from 'lucide-react';
import { formatETB } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { MenuGrid } from '@/src/components/site/MenuGrid';
import { FoodRequestSection } from '@/src/components/site/FoodRequestSection';

export function MenuPage() {
  const { cartCount, subtotal, navigate } = useStore();

  return (
    <div className="min-h-screen bg-background pb-24 pt-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-line pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              Full Digital Menu
            </p>
            <h1 className="mt-2 text-5xl font-bold text-brown md:text-6xl">
              Traditional Foods, Breakfast &amp; Drinks
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Explore our signature Kurt, Ina Kitfo, Doro Wot, fasting platters, sizzling meat
              dishes, Ethiopian breakfast classics, and drinks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <a
              href="#special-request"
              className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full border border-line-gold bg-surface px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-gold-soft"
            >
              <ChefHat className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Request a Special Dish</span>
            </a>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('order')}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">
                  Checkout ({cartCount}) · {formatETB(subtotal)}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <MenuGrid showFilters />

        <div className="mt-20">
          <FoodRequestSection />
        </div>
      </div>
    </div>
  );
}

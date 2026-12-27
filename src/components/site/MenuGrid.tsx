import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
  formatETB,
  MENU_CATEGORIES,
  MenuItemRecord,
} from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';
import { DishDetailModal } from './DishDetailModal';

interface MenuGridProps {
  limit?: number;
  featuredOnly?: boolean;
  showFilters?: boolean;
}

export function MenuGrid({
  limit,
  featuredOnly = false,
  showFilters = true,
}: MenuGridProps) {
  const { menuItems, addToCart } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [activeDish, setActiveDish] = useState<MenuItemRecord | null>(null);

  const availableCategories = useMemo(() => {
    const extras = Array.from(
      new Set(
        menuItems
          .map((m) => m.category)
          .filter((c) => !MENU_CATEGORIES.includes(c as (typeof MENU_CATEGORIES)[number]))
      )
    );
    return ['All', ...MENU_CATEGORIES, ...extras];
  }, [menuItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      if (featuredOnly && !item.isFeatured) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.amharic.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => a.sortOrder - b.sortOrder);
    return limit ? list.slice(0, limit) : list;
  }, [menuItems, featuredOnly, selectedCategory, search, limit]);

  return (
    <div>
      {showFilters && (
        <div className="mb-10 flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-surface-soft p-1.5">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-brown text-background shadow-sm'
                    : 'text-foreground/80 hover:bg-beige/60 hover:text-brown'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="relative block sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search kurt, kitfo, beyaynetu, breakfast, drinks..."
              className="min-h-[44px] w-full rounded-full border border-line-gold bg-surface pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-brown focus:outline-none"
            />
          </label>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-line-gold bg-surface px-6 py-16 text-center shadow-card">
          <p className="font-display text-3xl text-brown">No dishes match your filter</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Clear your search or choose another category to browse our full menu.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearch('');
            }}
            className="mt-5 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground hover:bg-gold-hover"
          >
            Show all dishes
          </button>
        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card transition-all duration-250 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <button
                type="button"
                onClick={() => setActiveDish(item)}
                className="relative aspect-[4/3] w-full overflow-hidden bg-surface-soft text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label={`View details for ${item.name}`}
              >
                <FoodPlateVisual
                  src={item.imageUrl}
                  alt={item.name}
                  title={item.name}
                  amharic={item.amharic}
                  category={item.category}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </button>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{item.category}</span>
                  <span className={item.available ? 'font-medium text-emerald-700' : 'font-medium text-crimson'}>
                    {item.available ? 'Available' : 'Sold Out'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveDish(item)}
                  className="mt-2 text-left"
                >
                  <h3 className="text-2xl font-bold text-brown transition-colors group-hover:text-brown-light">
                    {item.name}
                  </h3>
                </button>
                {item.amharic && (
                  <p className="mt-0.5 text-sm font-medium text-gold">{item.amharic}</p>
                )}

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-lg font-bold tabular-nums text-brown">
                    {formatETB(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!item.available}
                    onClick={() => addToCart(item)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-5 py-2 text-xs font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.available ? 'Add to Cart' : 'Unavailable'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DishDetailModal item={activeDish} onClose={() => setActiveDish(null)} />
    </div>
  );
}

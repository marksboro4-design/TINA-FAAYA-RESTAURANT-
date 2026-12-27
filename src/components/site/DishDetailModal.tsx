import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatETB, MenuItemRecord } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';

interface DishDetailModalProps {
  item: MenuItemRecord | null;
  onClose: () => void;
}

const PREPARATION_OPTIONS = ['Traditional Medium', 'Mild Spice', 'Extra Mitmita'];

export function DishDetailModal({ item, onClose }: DishDetailModalProps) {
  const { addToCart } = useStore();
  const [spiceLevel, setSpiceLevel] = useState(PREPARATION_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    setSpiceLevel(PREPARATION_OPTIONS[0]);
    setQuantity(1);
    setNote('');
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const handleAdd = () => {
    addToCart(item, {
      spiceLevel: item.category === 'Drinks' ? 'Standard' : spiceLevel,
      quantity,
      note,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brown-deep/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tf-dish-title"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card-hover md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-brown shadow-sm hover:bg-surface"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-[4/3] bg-surface-soft md:aspect-auto md:h-full">
          <FoodPlateVisual
            src={item.imageUrl}
            alt={item.name}
            title={item.name}
            amharic={item.amharic}
            category={item.category}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-6 md:p-8">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className={item.available ? 'font-medium text-emerald-700' : 'font-medium text-crimson'}>
              {item.available ? 'Available' : 'Sold Out'}
            </span>
          </div>

          <h2 id="tf-dish-title" className="mt-2 text-3xl font-bold text-brown">
            {item.name}
          </h2>
          {item.amharic && <p className="mt-0.5 text-sm font-medium text-gold">{item.amharic}</p>}

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>

          {item.category !== 'Drinks' && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold text-foreground">Spice preference</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {PREPARATION_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpiceLevel(opt)}
                    className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-xs font-medium transition-colors ${
                      spiceLevel === opt
                        ? 'border-brown bg-brown text-background'
                        : 'border-line-gold bg-background text-foreground hover:border-brown'
                    }`}
                  >
                    {opt.replace('Traditional ', '')}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="tf-dish-note" className="block text-xs font-semibold text-foreground">
              Special note (optional)
            </label>
            <input
              id="tf-dish-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Leb-leb, extra ayib, extra awaze..."
              className="mt-1.5 w-full rounded-xl border border-line-gold bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-brown focus:outline-none"
            />
          </div>

          <div className="mt-6 flex items-center gap-3 pt-2">
            <div className="flex items-center rounded-full border border-line-gold bg-background p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-brown hover:bg-surface-soft"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums text-foreground">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-brown hover:bg-surface-soft"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!item.available}
              onClick={handleAdd}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-45 tabular-nums"
            >
              <span>{item.available ? 'Add to Cart' : 'Unavailable'}</span>
              {item.available && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatETB(item.price * quantity)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

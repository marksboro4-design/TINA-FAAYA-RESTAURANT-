import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatETB } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';

export function BagDrawer() {
  const {
    isBagOpen,
    closeBag,
    cart,
    subtotal,
    deliveryFee,
    updateQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (!isBagOpen) return null;

  const total = subtotal + deliveryFee;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brown-deep/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Your order cart"
      onClick={closeBag}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-background shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-brown px-6 py-4 text-background">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="text-2xl font-semibold">Your Order</h2>
          </div>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-background hover:bg-brown-light/40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-brown/30" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl font-semibold text-brown">
                Your cart is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                Add Special Kurt, Ina Kitfo, Tibs, Doro Wot, or fresh coffee to start your order.
              </p>
              <button
                type="button"
                onClick={() => navigate('menu')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover"
              >
                Browse Menu <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-line-gold bg-surface-soft">
                    <FoodPlateVisual
                      src={item.imageUrl}
                      alt={item.name}
                      title={item.name.split(' ')[0]}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold text-brown">{item.name}</p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground hover:text-crimson"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.spiceLevel}
                      {item.note ? ` · ${item.note}` : ''}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line-gold bg-surface p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-brown hover:bg-surface-soft"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-brown hover:bg-surface-soft"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-brown">
                        {formatETB(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-line-gold bg-surface px-6 py-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-foreground">{formatETB(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Estimated delivery fee (free for Pickup)</dt>
                <dd className="tabular-nums text-foreground">{formatETB(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-brown">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatETB(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate('order')}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { FOOD_IMAGES } from '@/src/data/tinaFaaya';
import { useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from './FoodPlateVisual';

export function AboutSection() {
  const { settings } = useStore();

  return (
    <div className="overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card">
      <div className="grid items-stretch lg:grid-cols-2">
        <div className="relative aspect-[4/3] bg-surface-soft lg:aspect-auto lg:h-full">
          <FoodPlateVisual
            src={FOOD_IMAGES.fiyelTibs}
            alt="Sizzling Habtish Fiyel Tibs served in a traditional clay shekla skillet with teff injera, awaze, and senafich"
            title="Habtish Fiyel Tibs"
            amharic="ፍየል ጥብስ"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <div className="flex flex-col justify-center bg-surface p-8 md:p-12 lg:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Our story
          </p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-brown md:text-5xl">
            Warm hospitality rooted in Ethiopian tradition
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            At <strong className="font-semibold text-brown">{settings.restaurantName}</strong>,
            every gathering is a celebration of culture, generosity, and freshly prepared food.
            Our kitchen honors classic recipes passed down across generations—sizzling prime
            Fiyel Tibs to order in clay skillets, hand-cutting fresh Kurt, and dressing Ina Kitfo
            with pure aromatic niter kibbeh.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Dine comfortably with family in our warm dining room, or order online for quick
            pickup or delivery straight to your home and office with Telebirr, CBE Birr, or cash.
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-line pt-7">
            <div>
              <dt className="text-xs text-muted-foreground">House specialties</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-brown">Fiyel Tibs &amp; Kurt</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Ingredients</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-brown">Fresh daily</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Ordering</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-brown">Pickup &amp; Delivery</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

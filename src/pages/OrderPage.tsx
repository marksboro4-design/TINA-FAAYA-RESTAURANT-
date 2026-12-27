import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import {
  formatETB,
  OrderType,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PaymentMethod,
} from '@/src/data/tinaFaaya';
import { ReceiptSnapshot, useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from '@/src/components/site/FoodPlateVisual';

export function OrderPage() {
  const {
    cart,
    menuItems,
    subtotal,
    settings,
    addToCart,
    updateQuantity,
    removeFromCart,
    submitOrder,
    recentReceipts,
    navigate,
  } = useStore();

  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Telebirr');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ReceiptSnapshot | null>(null);

  const featuredItems = menuItems.filter((m) => m.available).slice(0, 3);
  const activeDeliveryFee = cart.length > 0 && orderType === 'Delivery' ? settings.deliveryFee : 0;
  const total = subtotal + activeDeliveryFee;
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const isMobileMoney = paymentMethod === 'Telebirr' || paymentMethod === 'CBE Birr';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (cart.length === 0) {
      setError('Please add at least one food item to your cart.');
      return;
    }
    if (customerName.trim().length < 2 || phone.trim().length < 6) {
      setError('Please enter your full name and valid phone number.');
      return;
    }
    if (orderType === 'Delivery' && address.trim().length < 4) {
      setError('Please provide your delivery address.');
      return;
    }
    if (isMobileMoney && (!paymentPhone.trim() || !paymentReference.trim())) {
      setError(`Please enter your ${paymentMethod} phone number and transaction reference.`);
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await submitOrder({
        customerName,
        phone,
        address,
        orderType,
        notes,
        paymentMethod,
        paymentPhone: isMobileMoney ? paymentPhone : '',
        paymentReference: isMobileMoney ? paymentReference : '',
      });
      setConfirmed(receipt);
      setCustomerName('');
      setPhone('');
      setAddress('');
      setNotes('');
      setPaymentPhone('');
      setPaymentReference('');
    } catch {
      setError('Could not place your order right now. Please try again or use WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const statusIndex = Math.max(0, PAYMENT_STATUSES.indexOf(confirmed.paymentStatus));
    const waText = encodeURIComponent(
      `Hello Tina Faaya Restaurant! Order ${confirmed.orderNumber} (${confirmed.orderType}) — ${confirmed.itemSummary}. Total: ${formatETB(confirmed.total)}. Payment: ${confirmed.paymentMethod}${confirmed.paymentReference ? ` (Ref: ${confirmed.paymentReference})` : ''}.`
    );

    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-32 md:px-6">
        <div className="rounded-3xl border border-line-gold bg-surface p-8 shadow-card md:p-10">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="mt-1 h-9 w-9 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                Order confirmation
              </p>
              <h1 className="mt-1 text-4xl font-bold text-brown md:text-5xl">
                Thank you, {confirmed.customerName}!
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Order <strong className="text-brown">{confirmed.orderNumber}</strong> (
                {confirmed.orderType}) has been received by Tina Faaya Restaurant.
              </p>
              <p className="mt-2 text-xs font-medium text-muted-foreground">
                {confirmed.notificationStatus === 'sent'
                  ? 'Automatic WhatsApp alert sent to the restaurant owner.'
                  : 'Order saved safely. You can also tap "Send on WhatsApp" below to notify the kitchen directly.'}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-sm font-semibold text-brown">
              Payment &amp; Order Status:{' '}
              <span className="text-gold">{confirmed.paymentStatus}</span>
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {PAYMENT_STATUSES.map((label, idx) => (
                <div
                  key={label}
                  className={`rounded-xl border px-3 py-2.5 text-center text-[11px] font-medium ${
                    idx <= statusIndex
                      ? 'border-gold bg-gold-soft text-brown'
                      : 'border-line bg-background text-muted-foreground'
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="text-2xl font-bold text-brown">Receipt Summary</h2>
            <ul className="mt-4 divide-y divide-line text-sm">
              {confirmed.items.map((item) => (
                <li key={item.key} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-foreground">
                      {item.quantity} × {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.spiceLevel}
                      {item.note ? ` · ${item.note}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-brown">
                    {formatETB(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Order type</dt>
                <dd className="font-medium text-foreground">{confirmed.orderType}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Payment method</dt>
                <dd className="font-medium text-foreground">{confirmed.paymentMethod}</dd>
              </div>
              {confirmed.paymentReference && (
                <div className="flex justify-between text-muted-foreground">
                  <dt>Transaction reference</dt>
                  <dd className="font-mono text-xs text-brown">{confirmed.paymentReference}</dd>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-foreground">{formatETB(confirmed.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Delivery fee</dt>
                <dd className="tabular-nums text-foreground">
                  {confirmed.orderType === 'Pickup' ? 'Free (Pickup)' : formatETB(confirmed.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-brown">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatETB(confirmed.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${whatsappClean}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setConfirmed(null);
                navigate('menu');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground hover:bg-gold-hover"
            >
              <span>Order Again</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-28 md:px-6">
      <button
        type="button"
        onClick={() => navigate('menu')}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brown"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to menu</span>
      </button>

      <div className="mb-10 border-b border-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Online ordering
        </p>
        <h1 className="mt-2 text-5xl font-bold text-brown md:text-6xl">
          Checkout &amp; Payment
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="space-y-12">
          <div className="rounded-3xl border border-line-gold bg-surface p-10 text-center shadow-card">
            <p className="font-display text-3xl font-bold text-brown">Your cart is empty</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Add Special Kurt, Ina Kitfo, Tibs, or Doro Wot below to begin ordering.
            </p>
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover"
            >
              Browse Menu <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-2xl border border-line-gold bg-surface p-4 shadow-card"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-soft">
                  <FoodPlateVisual
                    src={item.imageUrl}
                    alt={item.name}
                    title={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl font-bold text-brown">
                    {item.name}
                  </p>
                  <p className="text-sm font-semibold tabular-nums text-gold">
                    {formatETB(item.price)}
                  </p>
                  <button
                    type="button"
                    onClick={() => addToCart(item)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brown hover:text-gold"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add to cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-3xl border border-line-gold bg-surface p-6 shadow-card md:p-8 lg:col-span-7"
          >
            {error && (
              <p className="rounded-xl border border-crimson/35 bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson">
                {error}
              </p>
            )}

            {/* Order Type */}
            <div>
              <h2 className="text-2xl font-bold text-brown">1. Choose Order Type</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {(['Delivery', 'Pickup'] as OrderType[]).map((type) => {
                  const active = orderType === type;
                  const Icon = type === 'Delivery' ? Bike : Store;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                        active
                          ? 'border-brown bg-brown text-background shadow-sm'
                          : 'border-line-gold bg-background text-foreground hover:border-brown'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-gold' : 'text-brown'}`} />
                      <span>{type === 'Delivery' ? `Delivery (${formatETB(settings.deliveryFee)})` : 'Pickup (Free)'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Customer Details */}
            <div className="border-t border-line pt-6">
              <h2 className="text-2xl font-bold text-brown">2. Customer Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ord-name" className="block text-xs font-semibold text-foreground">
                    Full Name
                  </label>
                  <input
                    id="ord-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ord-phone" className="block text-xs font-semibold text-foreground">
                    Phone Number
                  </label>
                  <input
                    id="ord-phone"
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09..."
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
              </div>

              {orderType === 'Delivery' && (
                <div className="mt-4">
                  <label htmlFor="ord-address" className="block text-xs font-semibold text-foreground">
                    Delivery Address
                  </label>
                  <input
                    id="ord-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Sub-city, street, building or landmark..."
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line-gold bg-background px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
                  />
                </div>
              )}

              <div className="mt-4">
                <label htmlFor="ord-notes" className="block text-xs font-semibold text-foreground">
                  Order Notes (optional)
                </label>
                <textarea
                  id="ord-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Spice adjustments, gate code, pickup time..."
                  className="mt-1.5 w-full rounded-xl border border-line-gold bg-background p-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
                />
              </div>
            </div>

            {/* Ethiopian Payment Options */}
            <div className="border-t border-line pt-6">
              <h2 className="text-2xl font-bold text-brown">3. Payment Method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {PAYMENT_METHODS.map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[54px] rounded-2xl border px-3 py-3 text-left text-sm transition-all ${
                        active
                          ? 'border-brown bg-gold-soft text-brown shadow-sm'
                          : 'border-line-gold bg-background text-foreground hover:border-brown'
                      }`}
                    >
                      <p className="font-semibold">{method}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {method === 'Telebirr'
                          ? 'Pay using Telebirr'
                          : method === 'CBE Birr'
                            ? 'Pay using CBE Birr'
                            : 'Pay when your order arrives'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {isMobileMoney && (
                <div className="mt-5 rounded-2xl border border-line-gold bg-surface-soft p-5">
                  <p className="text-sm font-semibold text-brown">
                    Pay using {paymentMethod}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Send <strong className="text-brown">{formatETB(total)}</strong> to Tina Faaya
                    Restaurant (<span className="tabular-nums font-medium">{settings.phone}</span>),
                    then enter your payment details below for quick confirmation.
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="pay-phone" className="block text-xs font-semibold text-foreground">
                        {paymentMethod} phone number
                      </label>
                      <input
                        id="pay-phone"
                        required
                        type="tel"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        placeholder="09..."
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-surface px-3.5 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-ref" className="block text-xs font-semibold text-foreground">
                        Transaction reference number
                      </label>
                      <input
                        id="pay-ref"
                        required
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="e.g. TXN8492014"
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-surface px-3.5 text-sm text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'Cash on Delivery' && (
                <p className="mt-4 rounded-2xl bg-surface-soft px-4 py-3 text-sm text-brown">
                  Pay when your order arrives ({orderType === 'Pickup' ? 'at the counter' : 'to our delivery rider'}).
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !settings.acceptingOrders}
              className="flex min-h-[50px] w-full items-center justify-center rounded-full bg-gold px-7 py-3 text-sm font-bold text-gold-foreground shadow-gold transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-45 tabular-nums"
            >
              {submitting ? 'Submitting order...' : `Confirm Order · ${formatETB(total)}`}
            </button>
          </form>

          {/* Sticky Order Summary */}
          <aside className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card md:p-8 lg:col-span-5 lg:self-start">
            <h2 className="border-b border-line pb-4 text-2xl font-bold text-brown">
              Cart Summary
            </h2>

            <ul className="divide-y divide-line">
              {cart.map((item) => (
                <li key={item.key} className="flex items-center gap-3 py-4">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-line-gold bg-surface-soft">
                    <FoodPlateVisual
                      src={item.imageUrl}
                      alt={item.name}
                      title={item.name.split(' ')[0]}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-brown">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.spiceLevel}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label={`Decrease ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-line-gold text-brown hover:bg-surface-soft"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label={`Increase ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-line-gold text-brown hover:bg-surface-soft"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="ml-auto text-muted-foreground hover:text-crimson"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-brown">
                    {formatETB(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-foreground">{formatETB(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Order type</dt>
                <dd className="font-medium text-foreground">{orderType}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Delivery fee</dt>
                <dd className="tabular-nums text-foreground">
                  {orderType === 'Pickup' ? 'Free' : formatETB(activeDeliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-brown">
                <dt>Total Amount</dt>
                <dd className="tabular-nums">{formatETB(total)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {recentReceipts.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="text-3xl font-bold text-brown">Recent Orders</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {recentReceipts.map((r) => (
              <div
                key={r.id}
                className="flex flex-col rounded-2xl border border-line-gold bg-surface p-5 shadow-card"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-2xl font-bold text-brown">{r.orderNumber}</p>
                  <span className="text-xs font-medium text-gold">{r.paymentStatus}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.itemSummary}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-sm">
                  <span className="font-bold tabular-nums text-brown">{formatETB(r.total)}</span>
                  <button
                    type="button"
                    onClick={() => setConfirmed(r)}
                    className="text-xs font-semibold text-gold hover:underline"
                  >
                    View receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

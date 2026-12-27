import {
  OrderNotificationPayload,
  sendOrderNotification,
} from '../../services/whatsappService.ts';

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) return false;
  bucket.count += 1;
  return true;
}

function validateOrderPayload(body: unknown): OrderNotificationPayload | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const orderNumber = typeof raw.orderNumber === 'string' ? raw.orderNumber.trim().slice(0, 24) : '';
  const customerName =
    typeof raw.customerName === 'string' ? raw.customerName.trim().slice(0, 100) : '';
  const customerPhone =
    typeof raw.customerPhone === 'string' ? raw.customerPhone.trim().slice(0, 32) : '';
  const orderType =
    raw.orderType === 'Pickup' ? 'Pickup' : raw.orderType === 'Delivery' ? 'Delivery' : null;
  const deliveryAddress =
    typeof raw.deliveryAddress === 'string' ? raw.deliveryAddress.trim().slice(0, 240) : '';
  const totalAmount = Number(raw.totalAmount);
  const paymentMethod =
    typeof raw.paymentMethod === 'string' ? raw.paymentMethod.trim().slice(0, 40) : '';
  const paymentStatus =
    typeof raw.paymentStatus === 'string' ? raw.paymentStatus.trim().slice(0, 40) : '';
  const paymentReference =
    typeof raw.paymentReference === 'string' ? raw.paymentReference.trim().slice(0, 80) : undefined;
  const notes = typeof raw.notes === 'string' ? raw.notes.trim().slice(0, 300) : undefined;

  if (
    !orderNumber ||
    !/^[A-Z0-9-]+$/i.test(orderNumber.replace(/^#/, '')) ||
    customerName.length < 2 ||
    customerPhone.length < 6 ||
    !orderType ||
    deliveryAddress.length < 2 ||
    !Number.isFinite(totalAmount) ||
    totalAmount <= 0 ||
    totalAmount > 500_000 ||
    !Array.isArray(raw.items) ||
    raw.items.length === 0 ||
    raw.items.length > 50
  ) {
    return null;
  }

  const items = [];
  for (const entry of raw.items) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Record<string, unknown>;
    const foodName = typeof item.foodName === 'string' ? item.foodName.trim().slice(0, 100) : '';
    const quantity = Number(item.quantity);
    const price = Number(item.price);
    if (
      !foodName ||
      !Number.isFinite(quantity) ||
      quantity < 1 ||
      quantity > 100 ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 100_000
    ) {
      return null;
    }
    items.push({ foodName, quantity: Math.round(quantity), price });
  }

  return {
    orderNumber,
    customerName,
    customerPhone,
    orderType,
    deliveryAddress,
    items,
    totalAmount,
    paymentMethod,
    paymentStatus,
    paymentReference,
    notes,
  };
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const clientIp =
    req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    return new Response(
      JSON.stringify({
        sent: false,
        status: 'failed',
        error: 'Too many notification requests. Please wait a minute.',
      }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ sent: false, status: 'failed', error: 'Invalid JSON body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const payload = validateOrderPayload(body);
  if (!payload) {
    return new Response(
      JSON.stringify({ sent: false, status: 'failed', error: 'Invalid order notification payload.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const result = await sendOrderNotification(payload);
  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

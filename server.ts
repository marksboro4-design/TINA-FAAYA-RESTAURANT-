import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getWhatsAppConfigStatus,
  OrderNotificationPayload,
  sendOrderNotification,
} from './services/whatsappService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Simple in-memory rate limit to prevent spam on the public order notification route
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
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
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
  const orderType = raw.orderType === 'Pickup' ? 'Pickup' : raw.orderType === 'Delivery' ? 'Delivery' : null;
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

// Exposes only non-sensitive configuration status for the Admin Dashboard
app.get('/api/notifications/whatsapp/status', (_req: Request, res: Response) => {
  const status = getWhatsAppConfigStatus();
  res.json(status);
});

// Sends real WhatsApp order notification via configured provider (Meta, Twilio, or Business API)
app.post('/api/notifications/whatsapp', async (req: Request, res: Response) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      sent: false,
      status: 'failed',
      error: 'Too many notification requests. Please wait a minute.',
    });
    return;
  }

  const payload = validateOrderPayload(req.body);
  if (!payload) {
    res.status(400).json({
      sent: false,
      status: 'failed',
      error: 'Invalid order notification payload.',
    });
    return;
  }

  const result = await sendOrderNotification(payload);
  res.status(200).json(result);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tina Faaya Restaurant server running on http://localhost:${PORT}`);
  });
}

void startServer();

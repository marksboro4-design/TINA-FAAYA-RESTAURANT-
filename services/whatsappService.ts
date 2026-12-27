export type WhatsAppProvider = 'meta' | 'twilio' | 'business_api';

export interface OrderNotificationItem {
  foodName: string;
  quantity: number;
  price: number;
}

export interface OrderNotificationPayload {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  orderType: 'Delivery' | 'Pickup';
  deliveryAddress: string;
  items: OrderNotificationItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference?: string;
  notes?: string;
}

export interface WhatsAppConfigStatus {
  provider: WhatsAppProvider;
  configured: boolean;
  hasOwnerNumber: boolean;
  missingVars: string[];
}

export interface WhatsAppSendResult {
  sent: boolean;
  status: 'sent' | 'failed' | 'not_configured';
  provider: WhatsAppProvider;
  messageId?: string;
  error?: string;
}

function normalizeProvider(): WhatsAppProvider {
  const raw = (process.env.WHATSAPP_PROVIDER || 'meta').trim().toLowerCase();
  if (raw === 'twilio') return 'twilio';
  if (raw === 'business_api' || raw === 'business') return 'business_api';
  return 'meta';
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('251')) return `+${digits}`;
  if (digits.startsWith('0')) return `+251${digits.slice(1)}`;
  return digits ? `+${digits}` : '';
}

function isSafeHttpsEndpoint(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getWhatsAppConfigStatus(): WhatsAppConfigStatus {
  const provider = normalizeProvider();
  const ownerNumber = (process.env.OWNER_WHATSAPP_NUMBER || '').trim();
  const missingVars: string[] = [];

  if (!ownerNumber) missingVars.push('OWNER_WHATSAPP_NUMBER');

  if (provider === 'meta') {
    if (!process.env.META_WHATSAPP_TOKEN?.trim()) missingVars.push('META_WHATSAPP_TOKEN');
    if (!process.env.META_PHONE_NUMBER_ID?.trim()) missingVars.push('META_PHONE_NUMBER_ID');
  } else if (provider === 'twilio') {
    if (!process.env.TWILIO_ACCOUNT_SID?.trim()) missingVars.push('TWILIO_ACCOUNT_SID');
    if (!process.env.TWILIO_AUTH_TOKEN?.trim()) missingVars.push('TWILIO_AUTH_TOKEN');
    if (!process.env.TWILIO_WHATSAPP_FROM?.trim()) missingVars.push('TWILIO_WHATSAPP_FROM');
  } else {
    if (!process.env.WHATSAPP_API_URL?.trim()) missingVars.push('WHATSAPP_API_URL');
    if (!process.env.WHATSAPP_API_KEY?.trim()) missingVars.push('WHATSAPP_API_KEY');
  }

  return {
    provider,
    configured: missingVars.length === 0,
    hasOwnerNumber: Boolean(ownerNumber),
    missingVars,
  };
}

export function formatOrderWhatsAppMessage(order: OrderNotificationPayload): string {
  const divider = '--------------------------------';
  const itemLines = order.items
    .map((item) => `✓ ${item.foodName} x${item.quantity}`)
    .join('\n');

  const paymentStatusLabel =
    order.paymentStatus === 'Pending Payment' || order.paymentStatus === 'Payment Submitted'
      ? 'Pending Confirmation'
      : order.paymentStatus;

  const extraLines: string[] = [];
  if (order.paymentReference) {
    extraLines.push(`Payment Reference:\n${order.paymentReference}`);
  }
  if (order.notes) {
    extraLines.push(`Note:\n${order.notes}`);
  }

  return [
    divider,
    '🍽 NEW ORDER - Tina Faaya Restaurant',
    '',
    'Order ID:',
    order.orderNumber.startsWith('#') ? order.orderNumber : `#${order.orderNumber}`,
    '',
    'Customer:',
    order.customerName,
    '',
    'Phone:',
    order.customerPhone,
    '',
    'Order Type:',
    order.orderType,
    '',
    order.orderType === 'Pickup' ? 'Pickup Location:' : 'Delivery Address:',
    order.deliveryAddress,
    divider,
    'ORDER ITEMS:',
    '',
    itemLines,
    '',
    'Total:',
    `${Math.round(order.totalAmount).toLocaleString('en-US')} ETB`,
    divider,
    'Payment Method:',
    order.paymentMethod,
    '',
    'Payment Status:',
    paymentStatusLabel,
    ...(extraLines.length > 0 ? ['', ...extraLines] : []),
    divider,
    'Please login to admin dashboard to manage this order.',
    divider,
  ].join('\n');
}

async function sendViaMetaCloud(
  toPhone: string,
  message: string
): Promise<WhatsAppSendResult> {
  const token = process.env.META_WHATSAPP_TOKEN!.trim();
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID!.trim();
  const recipient = toPhone.replace(/^\+/, '');
  const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: recipient,
      type: 'text',
      text: { body: message },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    return {
      sent: false,
      status: 'failed',
      provider: 'meta',
      error: `Meta WhatsApp Cloud API returned HTTP ${response.status}${errBody ? `: ${errBody.slice(0, 180)}` : ''}`,
    };
  }

  const data = (await response.json().catch(() => ({}))) as {
    messages?: Array<{ id?: string }>;
  };

  return {
    sent: true,
    status: 'sent',
    provider: 'meta',
    messageId: data.messages?.[0]?.id,
  };
}

async function sendViaTwilio(
  toPhone: string,
  message: string
): Promise<WhatsAppSendResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
  const token = process.env.TWILIO_AUTH_TOKEN!.trim();
  const from = process.env.TWILIO_WHATSAPP_FROM!.trim();
  const fromFormatted = from.startsWith('whatsapp:') ? from : `whatsapp:${normalizePhone(from)}`;
  const toFormatted = toPhone.startsWith('whatsapp:') ? toPhone : `whatsapp:${toPhone}`;
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;

  const params = new URLSearchParams({
    From: fromFormatted,
    To: toFormatted,
    Body: message,
  });

  const authHeader = Buffer.from(`${sid}:${token}`).toString('base64');
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    return {
      sent: false,
      status: 'failed',
      provider: 'twilio',
      error: `Twilio WhatsApp API returned HTTP ${response.status}${errBody ? `: ${errBody.slice(0, 180)}` : ''}`,
    };
  }

  const data = (await response.json().catch(() => ({}))) as { sid?: string };
  return {
    sent: true,
    status: 'sent',
    provider: 'twilio',
    messageId: data.sid,
  };
}

async function sendViaBusinessApi(
  toPhone: string,
  message: string,
  order: OrderNotificationPayload
): Promise<WhatsAppSendResult> {
  const endpoint = process.env.WHATSAPP_API_URL!.trim();
  const apiKey = process.env.WHATSAPP_API_KEY!.trim();

  if (!isSafeHttpsEndpoint(endpoint)) {
    return {
      sent: false,
      status: 'failed',
      provider: 'business_api',
      error: 'WHATSAPP_API_URL must be a public HTTPS URL.',
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: toPhone,
      message,
      orderNumber: order.orderNumber,
      orderType: order.orderType,
      totalAmount: order.totalAmount,
    }),
  });

  if (!response.ok) {
    return {
      sent: false,
      status: 'failed',
      provider: 'business_api',
      error: `WhatsApp Business API returned HTTP ${response.status}.`,
    };
  }

  const data = (await response.json().catch(() => ({}))) as { id?: string; messageId?: string };
  return {
    sent: true,
    status: 'sent',
    provider: 'business_api',
    messageId: data.messageId ?? data.id,
  };
}

export async function sendOrderNotification(
  orderDetails: OrderNotificationPayload
): Promise<WhatsAppSendResult> {
  const config = getWhatsAppConfigStatus();
  if (!config.configured) {
    return {
      sent: false,
      status: 'not_configured',
      provider: config.provider,
      error: `WhatsApp API not configured. Missing environment variables: ${config.missingVars.join(', ')}`,
    };
  }

  const ownerPhone = normalizePhone(process.env.OWNER_WHATSAPP_NUMBER!.trim());
  if (!ownerPhone || ownerPhone.replace(/\D/g, '').length < 9) {
    return {
      sent: false,
      status: 'failed',
      provider: config.provider,
      error: 'OWNER_WHATSAPP_NUMBER is invalid.',
    };
  }

  const message = formatOrderWhatsAppMessage(orderDetails);

  try {
    if (config.provider === 'twilio') {
      return await sendViaTwilio(ownerPhone, message);
    }
    if (config.provider === 'business_api') {
      return await sendViaBusinessApi(ownerPhone, message, orderDetails);
    }
    return await sendViaMetaCloud(ownerPhone, message);
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      provider: config.provider,
      error: err instanceof Error ? err.message : 'Network error sending WhatsApp notification.',
    };
  }
}

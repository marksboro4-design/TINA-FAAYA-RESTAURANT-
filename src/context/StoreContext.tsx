import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  EmailAuthProvider,
  User,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  storage,
} from '@/src/lib/firebase';
import {
  DEFAULT_GALLERY,
  DEFAULT_REVIEWS,
  DEFAULT_SETTINGS,
  FOOD_REQUEST_STATUSES,
  FoodRequestRecord,
  FoodRequestStatus,
  GalleryItemRecord,
  INITIAL_MENU_SEED,
  isValidImageUrl,
  MenuItemRecord,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  RestaurantSettingsRecord,
  ReviewRecord,
} from '@/src/data/tinaFaaya';

export type AppRoute = 'home' | 'menu' | 'order' | 'admin-login' | 'admin';

export interface CartItem {
  key: string;
  menuItemId: string;
  name: string;
  price: number;
  imageUrl: string;
  spiceLevel: string;
  quantity: number;
  note: string;
}

export type NotificationDeliveryStatus = 'pending' | 'sent' | 'failed' | 'not_configured';

export interface WhatsAppStatusInfo {
  provider: string;
  configured: boolean;
  hasOwnerNumber: boolean;
  missingVars: string[];
}

export interface OrderLineItem {
  id: string;
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  spiceLevel?: string;
  note?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  orderType: OrderType;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentPhone: string;
  paymentReference: string;
  status: OrderStatus;
  notificationStatus: NotificationDeliveryStatus;
  notificationProvider: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
  itemSummary: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface CustomerSummary {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: Date | null;
}

export interface ReceiptSnapshot {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentPhone: string;
  paymentReference: string;
  notificationStatus: NotificationDeliveryStatus;
  notificationProvider?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  itemSummary: string;
  createdAtIso: string;
  items: CartItem[];
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, sectionId?: string) => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  menuItems: MenuItemRecord[];
  menuIsSeeded: boolean;
  reviews: ReviewRecord[];
  gallery: GalleryItemRecord[];
  settings: RestaurantSettingsRecord;
  orders: OrderRecord[];
  unseenOrderCount: number;
  markOrdersSeen: () => void;
  whatsappConfigStatus: WhatsAppStatusInfo | null;
  refreshWhatsAppStatus: () => Promise<void>;
  fetchOrderItems: (orderId: string) => Promise<OrderLineItem[]>;
  foodRequests: FoodRequestRecord[];
  foodRequestsLoading: boolean;
  submitFoodRequest: (input: {
    customerName: string;
    phone: string;
    requestedFood: string;
    quantity: string;
    notes: string;
  }) => Promise<void>;
  updateFoodRequestStatus: (id: string, status: FoodRequestStatus) => Promise<void>;
  deleteFoodRequest: (id: string) => Promise<void>;
  customers: CustomerSummary[];
  ordersLoading: boolean;
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  deliveryFee: number;
  isBagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addToCart: (
    item: MenuItemRecord,
    opts?: { spiceLevel?: string; quantity?: number; note?: string }
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  recentReceipts: ReceiptSnapshot[];
  submitOrder: (details: {
    customerName: string;
    phone: string;
    address: string;
    orderType: OrderType;
    notes: string;
    paymentMethod: PaymentMethod;
    paymentPhone: string;
    paymentReference: string;
  }) => Promise<ReceiptSnapshot>;
  submitReview: (input: {
    author: string;
    rating: number;
    dish: string;
    comment: string;
  }) => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
  signInAdminGoogle: () => Promise<boolean>;
  signInAdminEmail: (email: string, password: string) => Promise<boolean>;
  sendAdminPasswordReset: (email: string) => Promise<void>;
  sendAdminVerificationEmail: () => Promise<void>;
  refreshAdminAccess: () => Promise<boolean>;
  linkAdminPassword: (newPassword: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateOrderPayment: (
    orderId: string,
    paymentStatus: PaymentStatus,
    nextOrderStatus?: OrderStatus
  ) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  uploadImageFile: (file: File, folder: 'menu-images' | 'gallery-images') => Promise<string>;
  saveMenuItem: (data: Omit<MenuItemRecord, 'id'>, existingId?: string) => Promise<void>;
  toggleMenuAvailability: (item: MenuItemRecord) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  seedInitialMenu: () => Promise<void>;
  saveSettings: (next: RestaurantSettingsRecord) => Promise<void>;
  saveGalleryItem: (data: Omit<GalleryItemRecord, 'id'>) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
}

const CART_KEY = 'tina_faaya_cart_v2';
const RECEIPTS_KEY = 'tina_faaya_receipts_v2';

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate();
  }
  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [dbMenuItems, setDbMenuItems] = useState<MenuItemRecord[] | null>(null);
  const [dbReviews, setDbReviews] = useState<ReviewRecord[] | null>(null);
  const [dbGallery, setDbGallery] = useState<GalleryItemRecord[] | null>(null);
  const [settings, setSettings] = useState<RestaurantSettingsRecord>(DEFAULT_SETTINGS);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [foodRequests, setFoodRequests] = useState<FoodRequestRecord[]>([]);
  const [foodRequestsLoading, setFoodRequestsLoading] = useState(false);
  const [unseenOrderCount, setUnseenOrderCount] = useState(0);
  const [whatsappConfigStatus, setWhatsappConfigStatus] = useState<WhatsAppStatusInfo | null>(null);
  const knownOrderIdsRef = useRef<Set<string> | null>(null);
  const knownRequestIdsRef = useRef<Set<string> | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_KEY, []));
  const [recentReceipts, setRecentReceipts] = useState<ReceiptSnapshot[]>(() =>
    readStorage<ReceiptSnapshot[]>(RECEIPTS_KEY, [])
  );
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECEIPTS_KEY, JSON.stringify(recentReceipts));
    } catch {
      // ignore storage quota errors
    }
  }, [recentReceipts]);

  const resolveAdminAccess = async (current: User | null): Promise<boolean> => {
    setUser(current);
    if (!current) {
      setIsAdmin(false);
      setAuthReady(true);
      return false;
    }
    const isOwnerEmail =
      current.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
    if (isOwnerEmail && current.emailVerified) {
      setIsAdmin(true);
      setAuthReady(true);
      return true;
    }
    if (!current.emailVerified) {
      setIsAdmin(false);
      setAuthReady(true);
      return false;
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', current.uid));
      const allowed = adminSnap.exists();
      setIsAdmin(allowed);
      setAuthReady(true);
      return allowed;
    } catch {
      setIsAdmin(false);
      setAuthReady(true);
      return false;
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      void resolveAdminAccess(current);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'menuItems'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: MenuItemRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            amharic: String(data.amharic ?? ''),
            category: String(data.category ?? 'Traditional Ethiopian Foods'),
            description: String(data.description ?? ''),
            price: Number(data.price ?? 0),
            available: Boolean(data.available),
            imageUrl: String(data.imageUrl ?? ''),
            isFeatured: Boolean(data.isFeatured),
            sortOrder: Number(data.sortOrder ?? 0),
          };
        });
        items.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
        setDbMenuItems(items);
      },
      () => setDbMenuItems([])
    );
    return unsub;
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), limit(40));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setDbReviews(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              author: String(data.author ?? ''),
              rating: Number(data.rating ?? 5),
              dish: String(data.dish ?? ''),
              comment: String(data.comment ?? ''),
              dateLabel: String(data.dateLabel ?? ''),
            };
          })
        );
      },
      () => setDbReviews([])
    );
    return unsub;
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'gallery'), limit(30));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setDbGallery(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ''),
              caption: String(data.caption ?? ''),
              imageUrl: String(data.imageUrl ?? ''),
              category: data.category as GalleryItemRecord['category'],
            };
          })
        );
      },
      () => setDbGallery([])
    );
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'main'), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      const rawName = String(data.restaurantName ?? DEFAULT_SETTINGS.restaurantName).trim();
      const rawTagline = String(data.tagline ?? DEFAULT_SETTINGS.tagline).trim();
      const rawAddress = String(data.address ?? DEFAULT_SETTINGS.address).trim();
      setSettings({
        restaurantName:
          !rawName ||
          rawName === 'Tina Faaya Restaurant' ||
          rawName === 'Habtsh Fiyel Tibs'
            ? DEFAULT_SETTINGS.restaurantName
            : rawName,
        tagline:
          !rawTagline || rawTagline === 'Authentic Kurt, Ina Kitfo & Traditional Ethiopian Cuisine'
            ? DEFAULT_SETTINGS.tagline
            : rawTagline,
        phone: String(data.phone ?? DEFAULT_SETTINGS.phone),
        whatsapp: String(data.whatsapp ?? DEFAULT_SETTINGS.whatsapp),
        email: String(data.email ?? DEFAULT_SETTINGS.email),
        address:
          !rawAddress || rawAddress.includes('2FRJ+3RW')
            ? DEFAULT_SETTINGS.address
            : rawAddress,
        hours: String(data.hours ?? DEFAULT_SETTINGS.hours),
        deliveryFee: Number(data.deliveryFee ?? DEFAULT_SETTINGS.deliveryFee),
        acceptingOrders:
          typeof data.acceptingOrders === 'boolean'
            ? data.acceptingOrders
            : DEFAULT_SETTINGS.acceptingOrders,
      });
    });
    return unsub;
  }, []);

  const refreshWhatsAppStatus = async () => {
    try {
      const res = await fetch('/api/notifications/whatsapp/status');
      if (!res.ok) return;
      const data = (await res.json()) as WhatsAppStatusInfo;
      setWhatsappConfigStatus(data);
    } catch {
      setWhatsappConfigStatus(null);
    }
  };

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      setOrdersLoading(false);
      setUnseenOrderCount(0);
      knownOrderIdsRef.current = null;
      return;
    }
    void refreshWhatsAppStatus();
    setOrdersLoading(true);
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(120));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: OrderRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const rawStatus = String(data.status ?? 'Pending');
          const normalizedStatus: OrderStatus =
            rawStatus === 'Accepted'
              ? 'Confirmed'
              : rawStatus === 'Completed'
                ? 'Delivered'
                : (rawStatus as OrderStatus);
          return {
            id: d.id,
            orderNumber: String(data.orderNumber ?? d.id),
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            address: String(data.address ?? ''),
            orderType: (data.orderType === 'Pickup' ? 'Pickup' : 'Delivery') as OrderType,
            notes: String(data.notes ?? ''),
            paymentMethod: (data.paymentMethod ?? 'Cash on Delivery') as PaymentMethod,
            paymentStatus: (data.paymentStatus ?? 'Pending Payment') as PaymentStatus,
            paymentPhone: String(data.paymentPhone ?? ''),
            paymentReference: String(data.paymentReference ?? ''),
            status: normalizedStatus,
            notificationStatus: (data.notificationStatus ?? 'pending') as NotificationDeliveryStatus,
            notificationProvider: String(data.notificationProvider ?? ''),
            subtotal: Number(data.subtotal ?? 0),
            deliveryFee: Number(data.deliveryFee ?? 0),
            total: Number(data.total ?? 0),
            itemCount: Number(data.itemCount ?? 0),
            itemSummary: String(data.itemSummary ?? ''),
            createdAt: toDateOrNull(data.createdAt),
            updatedAt: toDateOrNull(data.updatedAt),
          };
        });

        const nextIds = new Set(list.map((o) => o.id));
        if (knownOrderIdsRef.current === null) {
          knownOrderIdsRef.current = nextIds;
        } else {
          let newlyArrived = 0;
          let latestNewOrder: OrderRecord | null = null;
          for (const order of list) {
            if (!knownOrderIdsRef.current.has(order.id)) {
              newlyArrived += 1;
              if (!latestNewOrder) latestNewOrder = order;
            }
          }
          knownOrderIdsRef.current = nextIds;
          if (newlyArrived > 0 && latestNewOrder) {
            setUnseenOrderCount((prev) => prev + newlyArrived);
            setToast(`New Order ${latestNewOrder.orderNumber} from ${latestNewOrder.customerName}`);
          }
        }

        setOrders(list);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setFoodRequests([]);
      setFoodRequestsLoading(false);
      knownRequestIdsRef.current = null;
      return;
    }
    setFoodRequestsLoading(true);
    const q = query(collection(db, 'foodRequests'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: FoodRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const rawStatus = String(data.status ?? 'New');
          const status = (
            FOOD_REQUEST_STATUSES.includes(rawStatus as FoodRequestStatus) ? rawStatus : 'New'
          ) as FoodRequestStatus;
          return {
            id: d.id,
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            requestedFood: String(data.requestedFood ?? ''),
            quantity: String(data.quantity ?? ''),
            notes: String(data.notes ?? ''),
            status,
            createdAt: toDateOrNull(data.createdAt),
            updatedAt: toDateOrNull(data.updatedAt),
          };
        });

        const nextIds = new Set(list.map((r) => r.id));
        if (knownRequestIdsRef.current === null) {
          knownRequestIdsRef.current = nextIds;
        } else {
          const newest = list.find((r) => !knownRequestIdsRef.current!.has(r.id));
          knownRequestIdsRef.current = nextIds;
          if (newest) {
            setToast(`New Special Dish Request from ${newest.customerName}`);
          }
        }

        setFoodRequests(list);
        setFoodRequestsLoading(false);
      },
      (error) => {
        setFoodRequestsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'foodRequests');
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  const markOrdersSeen = () => setUnseenOrderCount(0);

  const fetchOrderItems = async (orderId: string): Promise<OrderLineItem[]> => {
    try {
      const snap = await getDocs(collection(db, 'orders', orderId, 'items'));
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          menuItemId: String(data.menuItemId ?? ''),
          name: String(data.name ?? ''),
          unitPrice: Number(data.unitPrice ?? 0),
          quantity: Number(data.quantity ?? 1),
          lineTotal: Number(data.lineTotal ?? 0),
          spiceLevel: data.spiceLevel ? String(data.spiceLevel) : undefined,
          note: data.note ? String(data.note) : undefined,
        };
      });
    } catch {
      return [];
    }
  };

  const menuIsSeeded = (dbMenuItems?.length ?? 0) > 0;

  const menuItems: MenuItemRecord[] = useMemo(() => {
    if (dbMenuItems && dbMenuItems.length > 0) return dbMenuItems;
    return INITIAL_MENU_SEED.map((item, idx) => ({ ...item, id: `seed-${idx + 1}` }));
  }, [dbMenuItems]);

  const reviews: ReviewRecord[] = useMemo(
    () => (dbReviews && dbReviews.length > 0 ? dbReviews : DEFAULT_REVIEWS),
    [dbReviews]
  );

  const gallery: GalleryItemRecord[] = useMemo(
    () => (dbGallery && dbGallery.length > 0 ? dbGallery : DEFAULT_GALLERY),
    [dbGallery]
  );

  const customers: CustomerSummary[] = useMemo(() => {
    const map = new Map<string, CustomerSummary>();
    for (const order of orders) {
      const key = order.phone.replace(/\s+/g, '').toLowerCase() || order.customerName.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.totalOrders += 1;
        if (order.status !== 'Cancelled') existing.totalSpent += order.total;
        if (order.createdAt && (!existing.lastOrderAt || order.createdAt > existing.lastOrderAt)) {
          existing.lastOrderAt = order.createdAt;
          existing.address = order.address;
          existing.name = order.customerName;
        }
      } else {
        map.set(key, {
          id: key,
          name: order.customerName,
          phone: order.phone,
          address: order.address,
          totalOrders: 1,
          totalSpent: order.status === 'Cancelled' ? 0 : order.total,
          lastOrderAt: order.createdAt,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const navigate = (to: AppRoute, sectionId?: string) => {
    setRoute(to);
    setIsBagOpen(false);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const deliveryFee = cart.length > 0 ? settings.deliveryFee : 0;

  const addToCart = (
    item: MenuItemRecord,
    opts?: { spiceLevel?: string; quantity?: number; note?: string }
  ) => {
    if (!item.available) {
      showToast(`${item.name} is currently unavailable.`);
      return;
    }
    const spiceLevel = opts?.spiceLevel ?? (item.category === 'Drinks' ? 'Standard' : 'Traditional Medium');
    const quantity = opts?.quantity ?? 1;
    const note = opts?.note?.trim() ?? '';
    const key = `${item.id}::${spiceLevel}::${note}`;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === key);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          imageUrl: item.imageUrl,
          spiceLevel,
          quantity,
          note,
        },
      ];
    });
    showToast(`Added ${quantity} × ${item.name} to your cart`);
  };

  const updateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  };

  const clearCart = () => setCart([]);

  const submitOrder = async (details: {
    customerName: string;
    phone: string;
    address: string;
    orderType: OrderType;
    notes: string;
    paymentMethod: PaymentMethod;
    paymentPhone: string;
    paymentReference: string;
  }): Promise<ReceiptSnapshot> => {
    if (cart.length === 0) throw new Error('Your cart is empty.');

    const orderId = makeSafeDocId('ord');
    const orderNumber = `TF-${Math.floor(1000 + Math.random() * 8999)}`;
    const orderSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const fee = details.orderType === 'Pickup' ? 0 : settings.deliveryFee;
    const orderTotal = orderSubtotal + fee;
    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const itemSummary = cart
      .map((i) => `${i.quantity}x ${i.name}`)
      .join(', ')
      .slice(0, 400);

    const paymentStatus: PaymentStatus =
      details.paymentMethod === 'Cash on Delivery'
        ? 'Pending Payment'
        : details.paymentReference.trim().length > 0
          ? 'Payment Submitted'
          : 'Pending Payment';

    const cleanAddress =
      details.orderType === 'Pickup'
        ? `Pickup at ${settings.address}`.slice(0, 240)
        : details.address.trim().slice(0, 240);

    const payload: Record<string, unknown> = {
      orderNumber,
      customerName: details.customerName.trim().slice(0, 100),
      phone: details.phone.trim().slice(0, 32),
      address: cleanAddress,
      orderType: details.orderType,
      paymentMethod: details.paymentMethod,
      paymentStatus,
      status: 'Pending',
      notificationStatus: 'pending',
      subtotal: orderSubtotal,
      deliveryFee: fee,
      total: orderTotal,
      itemCount,
      itemSummary,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const trimmedNotes = details.notes.trim().slice(0, 300);
    if (trimmedNotes) payload.notes = trimmedNotes;
    const trimmedPayPhone = details.paymentPhone.trim().slice(0, 32);
    if (trimmedPayPhone) payload.paymentPhone = trimmedPayPhone;
    const trimmedPayRef = details.paymentReference.trim().slice(0, 80);
    if (trimmedPayRef) payload.paymentReference = trimmedPayRef;

    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', orderId);
      batch.set(orderRef, payload);

      cart.forEach((item, idx) => {
        const lineRef = doc(db, 'orders', orderId, 'items', `item-${idx + 1}`);
        const linePayload: Record<string, unknown> = {
          menuItemId: item.menuItemId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
          name: item.name.slice(0, 100),
          unitPrice: item.price,
          quantity: item.quantity,
          lineTotal: item.price * item.quantity,
        };
        if (item.spiceLevel) linePayload.spiceLevel = item.spiceLevel.slice(0, 40);
        if (item.note) linePayload.note = item.note.slice(0, 200);
        batch.set(lineRef, linePayload);
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
    }

    // Trigger server-side WhatsApp notification (never blocks order completion)
    let notificationStatus: NotificationDeliveryStatus = 'failed';
    let notificationProvider: string | undefined;
    try {
      const res = await fetch('/api/notifications/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          customerName: details.customerName.trim(),
          customerPhone: details.phone.trim(),
          orderType: details.orderType,
          deliveryAddress: cleanAddress,
          items: cart.map((i) => ({
            foodName: i.name,
            quantity: i.quantity,
            price: i.price,
          })),
          totalAmount: orderTotal,
          paymentMethod: details.paymentMethod,
          paymentStatus,
          paymentReference: trimmedPayRef || undefined,
          notes: trimmedNotes || undefined,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          status?: NotificationDeliveryStatus;
          provider?: string;
        };
        notificationStatus = data.status ?? 'failed';
        notificationProvider = data.provider;
      }
    } catch {
      notificationStatus = 'failed';
    }

    const receipt: ReceiptSnapshot = {
      id: orderId,
      orderNumber,
      customerName: details.customerName.trim(),
      phone: details.phone.trim(),
      address: cleanAddress,
      orderType: details.orderType,
      paymentMethod: details.paymentMethod,
      paymentStatus,
      paymentPhone: trimmedPayPhone,
      paymentReference: trimmedPayRef,
      notificationStatus,
      notificationProvider,
      subtotal: orderSubtotal,
      deliveryFee: fee,
      total: orderTotal,
      itemSummary,
      createdAtIso: new Date().toISOString(),
      items: [...cart],
    };

    setRecentReceipts((prev) => [receipt, ...prev.slice(0, 5)]);
    clearCart();
    return receipt;
  };

  const submitReview = async (input: {
    author: string;
    rating: number;
    dish: string;
    comment: string;
  }) => {
    const id = makeSafeDocId('rev');
    const dateLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    try {
      await setDoc(doc(db, 'reviews', id), {
        author: input.author.trim().slice(0, 80),
        rating: Math.min(5, Math.max(1, Math.round(input.rating))),
        dish: input.dish.trim().slice(0, 80),
        comment: input.comment.trim().slice(0, 500),
        dateLabel,
        createdAt: serverTimestamp(),
      });
      showToast('Thank you for sharing your review.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
    }
  };

  const signInAdminGoogle = async (): Promise<boolean> => {
    const cred = await signInWithPopup(auth, googleProvider);
    await cred.user.getIdToken(true);
    return resolveAdminAccess(cred.user);
  };

  const signInAdminEmail = async (email: string, password: string): Promise<boolean> => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await cred.user.reload();
    await cred.user.getIdToken(true);
    return resolveAdminAccess(auth.currentUser ?? cred.user);
  };

  const sendAdminPasswordReset = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const sendAdminVerificationEmail = async (): Promise<void> => {
    if (!auth.currentUser) throw new Error('No signed-in user.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshAdminAccess = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    return resolveAdminAccess(auth.currentUser);
  };

  const linkAdminPassword = async (newPassword: string): Promise<void> => {
    const current = auth.currentUser;
    if (!current || !current.email) {
      throw new Error('Please sign in with Google first before setting a password.');
    }
    const cleanPassword = newPassword.trim();
    if (cleanPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const hasPasswordProvider = current.providerData.some((p) => p.providerId === 'password');
    if (hasPasswordProvider) {
      await updatePassword(current, cleanPassword);
    } else {
      const credential = EmailAuthProvider.credential(current.email, cleanPassword);
      await linkWithCredential(current, credential);
    }
    await current.reload();
    setUser(auth.currentUser ?? current);
    showToast('Email & Password login is now enabled for your account.');
  };

  const signOutAdmin = async () => {
    await signOut(auth);
    setIsAdmin(false);
    navigate('home');
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order marked ${status}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateOrderPayment = async (
    orderId: string,
    paymentStatus: PaymentStatus,
    nextOrderStatus?: OrderStatus
  ) => {
    try {
      const updates: Record<string, unknown> = {
        paymentStatus,
        updatedAt: serverTimestamp(),
      };
      if (nextOrderStatus) updates.status = nextOrderStatus;
      await updateDoc(doc(db, 'orders', orderId), updates);
      showToast(`Payment status set to ${paymentStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      showToast('Order removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const uploadImageFile = async (
    file: File,
    folder: 'menu-images' | 'gallery-images'
  ): Promise<string> => {
    if (!file.type.startsWith('image/')) {
      throw new Error('Please choose a PNG, JPG, or WebP image file.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `${folder}/${Date.now()}-${cleanName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return getDownloadURL(storageRef);
  };

  const saveMenuItem = async (data: Omit<MenuItemRecord, 'id'>, existingId?: string) => {
    const safeUrl = data.imageUrl.trim();
    if (!isValidImageUrl(safeUrl)) {
      throw new Error('Image URL must start with https:// or /assets/');
    }

    if (existingId && !existingId.startsWith('seed-')) {
      try {
        await updateDoc(doc(db, 'menuItems', existingId), {
          name: data.name.trim().slice(0, 100),
          amharic: data.amharic.trim().slice(0, 80),
          category: data.category,
          description: data.description.trim().slice(0, 500),
          price: Number(data.price),
          available: Boolean(data.available),
          imageUrl: safeUrl.slice(0, 600),
          isFeatured: Boolean(data.isFeatured),
          sortOrder: Number(data.sortOrder) || 1,
          updatedAt: serverTimestamp(),
        });
        showToast(`Updated ${data.name}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `menuItems/${existingId}`);
      }
      return;
    }

    const id = makeSafeDocId('dish');
    try {
      await setDoc(doc(db, 'menuItems', id), {
        name: data.name.trim().slice(0, 100),
        amharic: data.amharic.trim().slice(0, 80),
        category: data.category,
        description: data.description.trim().slice(0, 500),
        price: Number(data.price),
        available: Boolean(data.available),
        imageUrl: safeUrl.slice(0, 600),
        isFeatured: Boolean(data.isFeatured),
        sortOrder: Number(data.sortOrder) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Added ${data.name} to the menu.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `menuItems/${id}`);
    }
  };

  const toggleMenuAvailability = async (item: MenuItemRecord) => {
    if (item.id.startsWith('seed-')) {
      showToast('Click "Save Starter Menu to Database" first to edit starter dishes.');
      return;
    }
    try {
      await updateDoc(doc(db, 'menuItems', item.id), {
        available: !item.available,
        updatedAt: serverTimestamp(),
      });
      showToast(`${item.name} marked ${!item.available ? 'Available' : 'Unavailable'}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `menuItems/${item.id}`);
    }
  };

  const deleteMenuItem = async (id: string) => {
    if (id.startsWith('seed-')) {
      showToast('Starter dishes are preview-only until saved to your database.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'menuItems', id));
      showToast('Menu item deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `menuItems/${id}`);
    }
  };

  const seedInitialMenu = async () => {
    try {
      const batch = writeBatch(db);
      INITIAL_MENU_SEED.forEach((item, idx) => {
        const refDoc = doc(db, 'menuItems', `tf-dish-${idx + 1}`);
        batch.set(refDoc, {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      showToast('Habtish Fiyel Tibs menu saved to database.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'menuItems');
    }
  };

  const saveSettings = async (next: RestaurantSettingsRecord) => {
    try {
      await setDoc(doc(db, 'settings', 'main'), {
        restaurantName: next.restaurantName.trim().slice(0, 100),
        tagline: next.tagline.trim().slice(0, 160),
        phone: next.phone.trim().slice(0, 40),
        whatsapp: next.whatsapp.trim().slice(0, 40),
        email: next.email.trim().slice(0, 160),
        address: next.address.trim().slice(0, 240),
        hours: next.hours.trim().slice(0, 120),
        deliveryFee: Math.max(0, Number(next.deliveryFee) || 0),
        acceptingOrders: Boolean(next.acceptingOrders),
        updatedAt: serverTimestamp(),
      });
      showToast('Restaurant settings saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/main');
    }
  };

  const saveGalleryItem = async (data: Omit<GalleryItemRecord, 'id'>) => {
    const id = makeSafeDocId('gal');
    try {
      await setDoc(doc(db, 'gallery', id), {
        title: data.title.trim().slice(0, 80),
        caption: data.caption.trim().slice(0, 200),
        imageUrl: data.imageUrl.trim().slice(0, 600),
        category: data.category,
        createdAt: serverTimestamp(),
      });
      showToast('Gallery photo added.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `gallery/${id}`);
    }
  };

  const deleteGalleryItem = async (id: string) => {
    if (id.startsWith('tf-gal-')) return;
    try {
      await deleteDoc(doc(db, 'gallery', id));
      showToast('Gallery photo removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
    }
  };

  const submitFoodRequest = async (input: {
    customerName: string;
    phone: string;
    requestedFood: string;
    quantity: string;
    notes: string;
  }) => {
    const id = makeSafeDocId('req');
    const payload: Record<string, unknown> = {
      customerName: input.customerName.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 32),
      requestedFood: input.requestedFood.trim().slice(0, 200),
      quantity: input.quantity.trim().slice(0, 60),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const trimmedNotes = input.notes.trim().slice(0, 500);
    if (trimmedNotes) payload.notes = trimmedNotes;
    try {
      await setDoc(doc(db, 'foodRequests', id), payload);
      showToast('Special dish request submitted! Our team will contact you soon.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `foodRequests/${id}`);
    }
  };

  const updateFoodRequestStatus = async (id: string, status: FoodRequestStatus) => {
    try {
      await updateDoc(doc(db, 'foodRequests', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Dish request marked ${status}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `foodRequests/${id}`);
    }
  };

  const deleteFoodRequest = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'foodRequests', id));
      showToast('Dish request deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `foodRequests/${id}`);
    }
  };

  const deleteReview = async (id: string) => {
    if (id.startsWith('tf-rev-')) return;
    try {
      await deleteDoc(doc(db, 'reviews', id));
      showToast('Review deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        authReady,
        user,
        isAdmin,
        menuItems,
        menuIsSeeded,
        reviews,
        gallery,
        settings,
        orders,
        unseenOrderCount,
        markOrdersSeen,
        whatsappConfigStatus,
        refreshWhatsAppStatus,
        fetchOrderItems,
        foodRequests,
        foodRequestsLoading,
        submitFoodRequest,
        updateFoodRequestStatus,
        deleteFoodRequest,
        customers,
        ordersLoading,
        cart,
        cartCount,
        subtotal,
        deliveryFee,
        isBagOpen,
        openBag: () => setIsBagOpen(true),
        closeBag: () => setIsBagOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        recentReceipts,
        submitOrder,
        submitReview,
        toast,
        showToast,
        signInAdminGoogle,
        signInAdminEmail,
        sendAdminPasswordReset,
        sendAdminVerificationEmail,
        refreshAdminAccess,
        linkAdminPassword,
        signOutAdmin,
        updateOrderStatus,
        updateOrderPayment,
        deleteOrder,
        uploadImageFile,
        saveMenuItem,
        toggleMenuAvailability,
        deleteMenuItem,
        seedInitialMenu,
        saveSettings,
        saveGalleryItem,
        deleteGalleryItem,
        deleteReview,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

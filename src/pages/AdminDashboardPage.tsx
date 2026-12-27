import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Eye,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FOOD_REQUEST_STATUSES,
  FoodRequestStatus,
  formatETB,
  MENU_CATEGORIES,
  MenuCategory,
  MenuItemRecord,
  ORDER_STATUSES,
  OrderStatus,
  PAYMENT_STATUSES,
  PaymentStatus,
  RestaurantSettingsRecord,
} from '@/src/data/tinaFaaya';
import { OrderLineItem, OrderRecord, useStore } from '@/src/context/StoreContext';
import { FoodPlateVisual } from '@/src/components/site/FoodPlateVisual';

type AdminTab = 'dashboard' | 'orders' | 'requests' | 'menu' | 'customers' | 'reports' | 'settings';

const REQUEST_STATUS_COLOR: Record<FoodRequestStatus, string> = {
  New: 'text-amber-700',
  Reviewing: 'text-sky-700',
  Accepted: 'text-emerald-700',
  Completed: 'text-brown',
  Cancelled: 'text-crimson',
};

const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  Pending: 'text-amber-700',
  Confirmed: 'text-sky-700',
  Preparing: 'text-orange-700',
  Ready: 'text-indigo-700',
  Delivered: 'text-emerald-700',
  Cancelled: 'text-crimson',
};

function formatDateTime(d: Date | null): string {
  if (!d) return 'Just now';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminDashboardPage() {
  const {
    user,
    isAdmin,
    authReady,
    orders,
    unseenOrderCount,
    markOrdersSeen,
    whatsappConfigStatus,
    fetchOrderItems,
    foodRequests,
    foodRequestsLoading,
    updateFoodRequestStatus,
    deleteFoodRequest,
    ordersLoading,
    customers,
    menuItems,
    menuIsSeeded,
    reviews,
    gallery,
    settings,
    navigate,
    signOutAdmin,
    linkAdminPassword,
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
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [requestFilter, setRequestFilter] = useState<'All' | FoodRequestStatus>('All');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<OrderLineItem[]>([]);
  const [loadingOrderItems, setLoadingOrderItems] = useState(false);

  const openOrderDetails = async (order: OrderRecord) => {
    setSelectedOrder(order);
    setSelectedOrderItems([]);
    setLoadingOrderItems(true);
    const items = await fetchOrderItems(order.id);
    setSelectedOrderItems(items);
    setLoadingOrderItems(false);
  };

  const [editingDish, setEditingDish] = useState<MenuItemRecord | null>(null);
  const [showDishForm, setShowDishForm] = useState(false);
  const [dishName, setDishName] = useState('');
  const [dishAmharic, setDishAmharic] = useState('');
  const [dishCategory, setDishCategory] = useState<MenuCategory>('Traditional Ethiopian Specialties');
  const [dishDescription, setDishDescription] = useState('');
  const [dishPrice, setDishPrice] = useState('650');
  const [dishImageUrl, setDishImageUrl] = useState('');
  const [dishAvailable, setDishAvailable] = useState(true);
  const [dishFeatured, setDishFeatured] = useState(false);
  const [dishFile, setDishFile] = useState<File | null>(null);
  const [savingDish, setSavingDish] = useState(false);
  const [dishError, setDishError] = useState<string | null>(null);

  const [settingsDraft, setSettingsDraft] = useState<RestaurantSettingsRecord>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galCategory, setGalCategory] = useState<'Atmosphere' | 'Kurt' | 'Kitfo' | 'Tradition'>('Kurt');
  const [galUrl, setGalUrl] = useState('');
  const [galFile, setGalFile] = useState<File | null>(null);
  const [savingGal, setSavingGal] = useState(false);

  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const hasPasswordLinked = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );

  const handleSetAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    if (newAdminPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await linkAdminPassword(newAdminPassword);
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setPasswordSuccess(
        `Password saved! You can now sign in with ${user?.email} and this password on the Admin Login page.`
      );
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setPasswordError(
          'Turn on Email/Password in Firebase Console first: Build → Authentication → Sign-in method → Email/Password → Enable → Save.'
        );
      } else if (code === 'auth/requires-recent-login') {
        setPasswordError(
          'For security, please sign out, sign back in with Google, and set your password again.'
        );
      } else {
        setPasswordError(
          err instanceof Error ? err.message : 'Could not save password. Please try again.'
        );
      }
    } finally {
      setSavingPassword(false);
    }
  };

  React.useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const awaitingConfirm = orders.filter((o) => o.paymentStatus === 'Payment Submitted').length;
    const dailyRevenue = orders
      .filter((o) => o.status !== 'Cancelled' && o.createdAt && o.createdAt.toDateString() === today)
      .reduce((sum, o) => sum + o.total, 0);
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    const dishCounts = new Map<string, number>();
    for (const order of orders) {
      if (!order.itemSummary) continue;
      order.itemSummary.split(',').forEach((part) => {
        const match = part.trim().match(/^(\d+)x\s+(.+)$/);
        if (match) {
          const qty = Number(match[1]) || 1;
          const name = match[2].trim();
          dishCounts.set(name, (dishCounts.get(name) ?? 0) + qty);
        }
      });
    }
    const popularFoods = Array.from(dishCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const statusData = ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));

    return {
      totalOrders,
      pendingOrders,
      awaitingConfirm,
      dailyRevenue,
      totalRevenue,
      popularFoods,
      statusData,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'All' && o.status !== orderFilter) return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.phone.toLowerCase().includes(q) &&
        !o.paymentReference.toLowerCase().includes(q) &&
        !o.itemSummary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearch]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading admin dashboard...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <h1 className="font-display text-4xl font-bold text-brown">Admin Sign-In Required</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Sign in with an authorized Habtish Fiyel Tibs owner account to confirm payments and
          manage orders.
        </p>
        <button
          type="button"
          onClick={() => navigate('admin-login')}
          className="mt-6 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover"
        >
          Go to Admin Login
        </button>
      </div>
    );
  }

  const openNewDishForm = () => {
    setEditingDish(null);
    setDishName('');
    setDishAmharic('');
    setDishCategory('Traditional Ethiopian Specialties');
    setDishDescription('');
    setDishPrice('650');
    setDishImageUrl('');
    setDishAvailable(true);
    setDishFeatured(false);
    setDishFile(null);
    setDishError(null);
    setShowDishForm(true);
  };

  const openEditDishForm = (item: MenuItemRecord) => {
    setEditingDish(item);
    setDishName(item.name);
    setDishAmharic(item.amharic);
    setDishCategory(
      MENU_CATEGORIES.includes(item.category as MenuCategory)
        ? (item.category as MenuCategory)
        : 'Traditional Ethiopian Specialties'
    );
    setDishDescription(item.description);
    setDishPrice(String(item.price));
    setDishImageUrl(item.imageUrl);
    setDishAvailable(item.available);
    setDishFeatured(item.isFeatured);
    setDishFile(null);
    setDishError(null);
    setShowDishForm(true);
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setDishError(null);
    const priceNum = Number(dishPrice);
    if (!dishName.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      setDishError('Please enter a valid dish name and positive price.');
      return;
    }
    setSavingDish(true);
    try {
      let finalImageUrl = dishImageUrl.trim();
      if (dishFile) {
        finalImageUrl = await uploadImageFile(dishFile, 'menu-images');
      }
      await saveMenuItem(
        {
          name: dishName,
          amharic: dishAmharic,
          category: dishCategory,
          description: dishDescription,
          price: priceNum,
          available: dishAvailable,
          imageUrl: finalImageUrl,
          isFeatured: dishFeatured,
          sortOrder: editingDish?.sortOrder ?? menuItems.length + 1,
        },
        editingDish?.id
      );
      setShowDishForm(false);
      setEditingDish(null);
    } catch (err) {
      setDishError(err instanceof Error ? err.message : 'Failed to save menu item.');
    } finally {
      setSavingDish(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSettings(settingsDraft);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim()) return;
    setSavingGal(true);
    try {
      let url = galUrl.trim();
      if (galFile) url = await uploadImageFile(galFile, 'gallery-images');
      if (!url) {
        showToast('Please upload an image or enter an https:// URL.');
        setSavingGal(false);
        return;
      }
      await saveGalleryItem({
        title: galTitle,
        caption: galCaption,
        category: galCategory,
        imageUrl: url,
      });
      setGalTitle('');
      setGalCaption('');
      setGalUrl('');
      setGalFile(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add gallery photo.');
    } finally {
      setSavingGal(false);
    }
  };

  const exportOrdersCsv = () => {
    const header = [
      'Order #',
      'Type',
      'Customer',
      'Phone',
      'Address',
      'Items',
      'Qty',
      'Total ETB',
      'Payment Method',
      'Payment Status',
      'Payment Ref',
      'Order Status',
      'Date',
    ];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.orderType,
      o.customerName,
      o.phone,
      o.address,
      o.itemSummary,
      String(o.itemCount),
      String(o.total),
      o.paymentMethod,
      o.paymentStatus,
      o.paymentReference,
      o.status,
      formatDateTime(o.createdAt),
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tina-faaya-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Orders exported as CSV.');
  };

  const newRequestCount = foodRequests.filter((r) => r.status === 'New').length;
  const filteredRequests = foodRequests.filter((r) =>
    requestFilter === 'All' ? true : r.status === requestFilter
  );

  const sidebarItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: stats.pendingOrders },
    { id: 'requests', label: 'Food Requests', icon: ChefHat, badge: newRequestCount },
    { id: 'menu', label: 'Menu Management', icon: UtensilsCrossed },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const selectTab = (id: AdminTab) => {
    setTab(id);
    setSidebarOpen(false);
    if (id === 'orders') markOrdersSeen();
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Deep Ethiopian Brown Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brown text-background transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gold/25 px-5">
          <div>
            <p className="font-display text-xl font-bold leading-tight text-gold">Habtish Fiyel Tibs</p>
            <p className="text-[11px] text-background/75">Restaurant Admin</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-background lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gold text-gold-foreground font-semibold'
                    : 'text-background/85 hover:bg-brown-light/45 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? 'bg-brown text-gold'
                        : 'bg-gold text-gold-foreground'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gold/25 p-4">
          <p className="truncate text-xs text-background/75">{user?.email}</p>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-gold/40 px-3 text-xs font-medium text-background hover:bg-brown-light/45"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gold" /> View Website
            </button>
            <button
              type="button"
              onClick={signOutAdmin}
              className="flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-background/25 px-3 text-xs font-medium text-background/85 hover:bg-brown-light/45"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line-gold text-brown lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-sans text-lg font-bold text-brown">
              {sidebarItems.find((i) => i.id === tab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectTab('orders')}
              aria-label="View new orders"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-gold bg-background text-brown hover:bg-gold-soft"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {(unseenOrderCount > 0 || stats.pendingOrders > 0) && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-crimson px-1 text-[10px] font-bold text-white tabular-nums">
                  {unseenOrderCount > 0 ? unseenOrderCount : stats.pendingOrders}
                </span>
              )}
            </button>
            {tab === 'menu' && (
              <button
                type="button"
                onClick={openNewDishForm}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-gold-foreground shadow-gold hover:bg-gold-hover"
              >
                <Plus className="h-4 w-4" /> Add Food
              </button>
            )}
            {(tab === 'orders' || tab === 'reports') && orders.length > 0 && (
              <button
                type="button"
                onClick={exportOrdersCsv}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-brown px-4 py-1.5 text-xs font-semibold text-brown hover:bg-brown hover:text-background"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          {/* 1. DASHBOARD OVERVIEW */}
          {tab === 'dashboard' && (
            <div className="space-y-8">
              <div
                className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  whatsappConfigStatus?.configured
                    ? 'border-emerald-500/40 bg-emerald-50 text-emerald-950'
                    : 'border-gold bg-gold-soft/60 text-brown'
                }`}
              >
                <div className="flex items-start gap-3">
                  <MessageCircle
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      whatsappConfigStatus?.configured ? 'text-emerald-700' : 'text-gold'
                    }`}
                  />
                  <div className="text-xs">
                    <p className="font-bold text-sm">
                      {whatsappConfigStatus?.configured
                        ? `Automatic WhatsApp alerts active (${whatsappConfigStatus.provider.toUpperCase()})`
                        : 'WhatsApp owner alerts ready to connect'}
                    </p>
                    <p className="mt-0.5 opacity-85">
                      {whatsappConfigStatus?.configured
                        ? 'Every submitted online order automatically sends a WhatsApp message to your configured owner number.'
                        : `Orders already save in real time below. To enable automatic WhatsApp pushes, set ${
                            whatsappConfigStatus?.missingVars?.join(', ') ||
                            'OWNER_WHATSAPP_NUMBER, META_WHATSAPP_TOKEN, META_PHONE_NUMBER_ID'
                          } in server environment secrets.`}
                    </p>
                  </div>
                </div>
                {unseenOrderCount > 0 && (
                  <button
                    type="button"
                    onClick={() => selectTab('orders')}
                    className="shrink-0 rounded-full bg-crimson px-4 py-2 text-xs font-bold text-white"
                  >
                    {unseenOrderCount} New Order{unseenOrderCount > 1 ? 's' : ''}
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Orders', value: String(stats.totalOrders) },
                  { label: 'Daily Revenue', value: formatETB(stats.dailyRevenue), accent: 'text-gold' },
                  { label: 'Payments to Confirm', value: String(stats.awaitingConfirm), accent: 'text-amber-700' },
                  { label: 'Customer Count', value: String(customers.length), accent: 'text-emerald-700' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-line-gold bg-surface p-6 shadow-card"
                  >
                    <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                    <p className={`mt-2 text-3xl font-bold tabular-nums ${kpi.accent ?? 'text-brown'}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card lg:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-brown">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-semibold text-gold hover:underline"
                    >
                      Manage all
                    </button>
                  </div>

                  {ordersLoading ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">Loading orders...</p>
                  ) : orders.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      Orders placed online will appear here instantly in real time.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-line text-xs text-muted-foreground">
                          <tr>
                            <th className="pb-2.5 pr-3 font-semibold">Order</th>
                            <th className="pb-2.5 pr-3 font-semibold">Customer</th>
                            <th className="pb-2.5 pr-3 font-semibold">Payment</th>
                            <th className="pb-2.5 text-right font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {orders.slice(0, 6).map((o) => (
                            <tr key={o.id}>
                              <td className="py-3 pr-3 font-semibold tabular-nums text-brown">
                                {o.orderNumber}
                              </td>
                              <td className="py-3 pr-3">
                                <p className="font-medium text-foreground">{o.customerName}</p>
                                <p className="text-xs text-muted-foreground">
                                  {o.orderType} · {o.status}
                                </p>
                              </td>
                              <td className="py-3 pr-3 text-xs">
                                <p className="font-medium text-foreground">{o.paymentMethod}</p>
                                <p className="text-muted-foreground">{o.paymentStatus}</p>
                              </td>
                              <td className="py-3 text-right font-bold tabular-nums text-brown">
                                {formatETB(o.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card lg:col-span-5">
                  <h2 className="mb-4 text-2xl font-bold text-brown">Popular Dishes</h2>
                  {stats.popularFoods.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      Popular dish counts populate automatically from incoming orders.
                    </p>
                  ) : (
                    <ul className="divide-y divide-line">
                      {stats.popularFoods.map((food) => (
                        <li key={food.name} className="flex items-center justify-between py-3 text-sm">
                          <span className="truncate pr-4 font-medium text-foreground">{food.name}</span>
                          <span className="shrink-0 font-semibold tabular-nums text-gold">
                            {food.count} ordered
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. ORDER MANAGEMENT + PAYMENT CONFIRMATION */}
          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-surface-soft p-1">
                  {(['All', ...ORDER_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderFilter(status)}
                      className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        orderFilter === status
                          ? 'bg-brown text-background'
                          : 'text-foreground/80 hover:bg-beige/60'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <label className="relative block sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order, phone, reference..."
                    className="min-h-[40px] w-full rounded-full border border-line-gold bg-surface pl-9 pr-3 text-xs text-foreground focus:border-brown focus:outline-none"
                  />
                </label>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-3xl border border-line-gold bg-surface px-6 py-16 text-center text-sm text-muted-foreground shadow-card">
                  No orders found for this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((o) => (
                    <article
                      key={o.id}
                      className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-bold tabular-nums text-brown">{o.orderNumber}</span>
                            <span className="text-muted-foreground">{formatDateTime(o.createdAt)}</span>
                            <span className="font-semibold text-gold">{o.orderType}</span>
                            <span className={`font-semibold ${ORDER_STATUS_COLOR[o.status]}`}>
                              {o.status}
                            </span>
                          </div>

                          <h3 className="font-sans text-lg font-bold text-foreground">
                            {o.customerName}{' '}
                            <span className="text-sm font-normal tabular-nums text-muted-foreground">
                              · {o.phone}
                            </span>
                          </h3>

                          <p className="text-sm text-foreground">{o.itemSummary}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: <span className="font-semibold text-foreground">{o.itemCount}</span>{' '}
                            · Address: <span className="text-foreground">{o.address}</span>
                          </p>

                          <div className="rounded-xl bg-surface-soft px-3.5 py-2.5 text-xs">
                            <span className="font-semibold text-brown">{o.paymentMethod}</span>
                            <span aria-hidden="true" className="mx-2 text-muted-foreground">·</span>
                            <span className="font-semibold text-gold">{o.paymentStatus}</span>
                            {o.paymentPhone && (
                              <span className="ml-2 text-muted-foreground">
                                Phone: <strong className="tabular-nums text-foreground">{o.paymentPhone}</strong>
                              </span>
                            )}
                            {o.paymentReference && (
                              <span className="ml-2 text-muted-foreground">
                                Ref: <strong className="font-mono text-brown">{o.paymentReference}</strong>
                              </span>
                            )}
                          </div>

                          {o.notes && (
                            <p className="text-xs italic text-brown">Note: {o.notes}</p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                          <p className="text-2xl font-bold tabular-nums text-brown">
                            {formatETB(o.total)}
                          </p>

                          {o.paymentStatus !== 'Payment Confirmed' &&
                            o.paymentStatus !== 'Delivered' &&
                            o.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderPayment(o.id, 'Payment Confirmed', 'Confirmed')
                                }
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-gold-foreground shadow-gold hover:bg-gold-hover"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Payment
                              </button>
                            )}

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Payment status for ${o.orderNumber}`}
                              value={o.paymentStatus}
                              onChange={(e) =>
                                updateOrderPayment(o.id, e.target.value as PaymentStatus)
                              }
                              className="min-h-[36px] rounded-lg border border-line-gold bg-background px-2.5 text-xs font-medium text-foreground focus:border-brown focus:outline-none"
                            >
                              {PAYMENT_STATUSES.map((ps) => (
                                <option key={ps} value={ps}>
                                  {ps}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Order status for ${o.orderNumber}`}
                              value={o.status}
                              onChange={(e) =>
                                updateOrderStatus(o.id, e.target.value as OrderStatus)
                              }
                              className="min-h-[36px] rounded-lg border border-line-gold bg-background px-2.5 text-xs font-medium text-foreground focus:border-brown focus:outline-none"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => void openOrderDetails(o)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line-gold bg-surface-soft px-3 text-xs font-semibold text-brown hover:bg-beige"
                            >
                              <Eye className="h-3.5 w-3.5" /> Details
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteOrder(o.id)}
                              aria-label={`Delete order ${o.orderNumber}`}
                              className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-line-gold text-muted-foreground hover:border-crimson hover:text-crimson"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. MENU MANAGEMENT */}
          {tab === 'menu' && (
            <div className="space-y-6">
              {!menuIsSeeded && (
                <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold bg-gold-soft/70 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <Database className="mt-0.5 h-5 w-5 shrink-0 text-brown" />
                    <div>
                      <p className="text-sm font-bold text-brown">
                        Save starter menu to Firestore
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Persist the starter Kurt, Ina Kitfo, Tibs, Doro Wot, Shiro, and Drinks
                        catalog to edit prices, upload photos, and manage availability.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={seedInitialMenu}
                    className="shrink-0 whitespace-nowrap rounded-full bg-brown px-5 py-2 text-xs font-semibold text-background hover:bg-brown-light"
                  >
                    Save Starter Menu to Database
                  </button>
                </div>
              )}

              {showDishForm && (
                <form
                  onSubmit={handleSaveDish}
                  className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-brown">
                      {editingDish ? `Edit ${editingDish.name}` : 'Add Food Item'}
                    </h2>
                    <button type="button" onClick={() => setShowDishForm(false)} className="text-muted-foreground">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {dishError && (
                    <p className="mb-4 rounded-xl border border-crimson/35 bg-crimson/10 px-4 py-2 text-sm text-crimson">
                      {dishError}
                    </p>
                  )}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-foreground">Food name</label>
                      <input
                        required
                        value={dishName}
                        onChange={(e) => setDishName(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground">Amharic name</label>
                      <input
                        value={dishAmharic}
                        onChange={(e) => setDishAmharic(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground">Category</label>
                      <select
                        value={dishCategory}
                        onChange={(e) => setDishCategory(e.target.value as MenuCategory)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm text-foreground focus:border-brown focus:outline-none"
                      >
                        {MENU_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground">Price (ETB)</label>
                      <input
                        required
                        type="number"
                        min={1}
                        step="1"
                        value={dishPrice}
                        onChange={(e) => setDishPrice(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-xs font-semibold text-foreground">Description</label>
                    <textarea
                      required
                      rows={2}
                      value={dishDescription}
                      onChange={(e) => setDishDescription(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-line-gold bg-background p-3 text-sm text-foreground focus:border-brown focus:outline-none"
                    />
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Upload food photo
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setDishFile(e.target.files?.[0] ?? null)}
                        className="mt-1.5 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-beige file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brown"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Or paste image URL
                      </label>
                      <input
                        value={dishImageUrl}
                        onChange={(e) => setDishImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm text-foreground focus:border-brown focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-6 text-sm text-foreground">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishAvailable}
                        onChange={(e) => setDishAvailable(e.target.checked)}
                        className="h-4 w-4 accent-brown"
                      />
                      <span>Available</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={dishFeatured}
                        onChange={(e) => setDishFeatured(e.target.checked)}
                        className="h-4 w-4 accent-brown"
                      />
                      <span>Featured on home page</span>
                    </label>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      type="submit"
                      disabled={savingDish}
                      className="rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-gold-foreground shadow-gold hover:bg-gold-hover disabled:opacity-50"
                    >
                      {savingDish ? 'Saving...' : editingDish ? 'Update Food' : 'Add to Menu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDishForm(false)}
                      className="rounded-full border border-line-gold px-5 py-2.5 text-sm text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {menuItems.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card"
                  >
                    <div className="aspect-[16/10] bg-surface-soft">
                      <FoodPlateVisual
                        src={item.imageUrl}
                        alt={item.name}
                        title={item.name}
                        amharic={item.amharic}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{item.category}</span>
                        <span className={item.available ? 'font-semibold text-emerald-700' : 'font-semibold text-crimson'}>
                          {item.available ? 'Available' : 'Disabled'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-2xl font-bold text-brown">
                        {item.name}
                      </h3>
                      <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                        <span className="font-bold tabular-nums text-brown">
                          {formatETB(item.price)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleMenuAvailability(item)}
                            className="rounded-lg border border-line-gold px-2.5 py-1 text-xs font-medium text-brown hover:bg-surface-soft"
                          >
                            {item.available ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditDishForm(item)}
                            aria-label={`Edit ${item.name}`}
                            className="rounded-lg border border-line-gold p-1.5 text-brown hover:bg-surface-soft"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMenuItem(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="rounded-lg border border-line-gold p-1.5 text-muted-foreground hover:border-crimson hover:text-crimson"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 2B. SPECIAL FOOD REQUESTS */}
          {tab === 'requests' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-surface-soft p-1">
                  {(['All', ...FOOD_REQUEST_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setRequestFilter(status)}
                      className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        requestFilter === status
                          ? 'bg-brown text-background'
                          : 'text-foreground/80 hover:bg-beige/60'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {filteredRequests.length} special dish request
                  {filteredRequests.length === 1 ? '' : 's'}
                </p>
              </div>

              {foodRequestsLoading ? (
                <div className="rounded-3xl border border-line-gold bg-surface px-6 py-16 text-center text-sm text-muted-foreground shadow-card">
                  Loading special dish requests...
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="rounded-3xl border border-line-gold bg-surface px-6 py-16 text-center text-sm text-muted-foreground shadow-card">
                  No special food requests in this view yet. Customers can request custom dishes
                  from the Menu page.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRequests.map((req) => {
                    const cleanWa = req.phone.replace(/[^0-9]/g, '').replace(/^0/, '251');
                    return (
                      <article
                        key={req.id}
                        className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card"
                      >
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              <span className={`font-bold ${REQUEST_STATUS_COLOR[req.status]}`}>
                                {req.status}
                              </span>
                              <span className="text-muted-foreground">
                                {formatDateTime(req.createdAt)}
                              </span>
                              <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold text-brown">
                                Qty: {req.quantity}
                              </span>
                            </div>

                            <h3 className="font-display text-2xl font-bold text-brown">
                              {req.requestedFood}
                            </h3>

                            <p className="text-sm font-medium text-foreground">
                              {req.customerName}{' '}
                              <span className="font-normal tabular-nums text-muted-foreground">
                                · {req.phone}
                              </span>
                            </p>

                            {req.notes && (
                              <p className="rounded-xl bg-surface-soft px-3.5 py-2 text-xs italic text-brown">
                                Note: {req.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`tel:${req.phone}`}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line-gold bg-background px-3.5 text-xs font-semibold text-brown hover:bg-gold-soft"
                              >
                                <Phone className="h-3.5 w-3.5" /> Call
                              </a>
                              <a
                                href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                                  `Hello ${req.customerName}, regarding your special dish request at Habtish Fiyel Tibs (${req.requestedFood} - ${req.quantity}):`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-600"
                              >
                                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                              </a>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {req.status !== 'Accepted' && req.status !== 'Completed' && (
                                <button
                                  type="button"
                                  onClick={() => updateFoodRequestStatus(req.id, 'Accepted')}
                                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-bold text-gold-foreground shadow-gold hover:bg-gold-hover"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                                </button>
                              )}
                              {req.status === 'Accepted' && (
                                <button
                                  type="button"
                                  onClick={() => updateFoodRequestStatus(req.id, 'Completed')}
                                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-brown px-4 text-xs font-bold text-background hover:bg-brown-light"
                                >
                                  Mark Completed
                                </button>
                              )}
                              <select
                                aria-label={`Status for request from ${req.customerName}`}
                                value={req.status}
                                onChange={(e) =>
                                  updateFoodRequestStatus(
                                    req.id,
                                    e.target.value as FoodRequestStatus
                                  )
                                }
                                className="min-h-[36px] rounded-lg border border-line-gold bg-background px-2.5 text-xs font-medium text-foreground focus:border-brown focus:outline-none"
                              >
                                {FOOD_REQUEST_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => deleteFoodRequest(req.id)}
                                aria-label={`Delete request from ${req.customerName}`}
                                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-line-gold text-muted-foreground hover:border-crimson hover:text-crimson"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. CUSTOMERS */}
          {tab === 'customers' && (
            <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card">
              <h2 className="mb-4 text-2xl font-bold text-brown">Customer Directory</h2>
              {customers.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  Customer details appear automatically when orders are submitted.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-xs text-muted-foreground">
                      <tr>
                        <th className="pb-3 pr-4 font-semibold">Customer</th>
                        <th className="pb-3 pr-4 font-semibold">Phone</th>
                        <th className="pb-3 pr-4 font-semibold">Address</th>
                        <th className="pb-3 pr-4 text-right font-semibold">Orders</th>
                        <th className="pb-3 text-right font-semibold">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="py-3.5 pr-4 font-semibold text-foreground">{c.name}</td>
                          <td className="py-3.5 pr-4 tabular-nums text-muted-foreground">{c.phone}</td>
                          <td className="py-3.5 pr-4 text-muted-foreground">{c.address}</td>
                          <td className="py-3.5 pr-4 text-right tabular-nums text-foreground">{c.totalOrders}</td>
                          <td className="py-3.5 text-right font-bold tabular-nums text-brown">
                            {formatETB(c.totalSpent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 5. REPORTS */}
          {tab === 'reports' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card">
                <h2 className="mb-4 text-2xl font-bold text-brown">Orders by Status</h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.statusData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(74,44,32,0.1)" />
                      <XAxis dataKey="status" stroke="#5f5043" fontSize={12} />
                      <YAxis allowDecimals={false} stroke="#5f5043" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#fff5e6',
                          borderColor: '#c89b3c',
                          color: '#1f1b16',
                        }}
                      />
                      <Bar dataKey="count" fill="#c89b3c" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card">
                <h2 className="mb-4 text-2xl font-bold text-brown">Popular Dishes</h2>
                {stats.popularFoods.length === 0 ? (
                  <p className="py-20 text-center text-sm text-muted-foreground">
                    Submit orders from the storefront to view popular dish performance.
                  </p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.popularFoods} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(74,44,32,0.1)" />
                        <XAxis type="number" allowDecimals={false} stroke="#5f5043" fontSize={12} />
                        <YAxis type="category" dataKey="name" width={130} stroke="#5f5043" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff5e6',
                            borderColor: '#c89b3c',
                            color: '#1f1b16',
                          }}
                        />
                        <Bar dataKey="count" fill="#4a2c20" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. SETTINGS */}
          {tab === 'settings' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleSaveSettings}
                className="space-y-4 rounded-3xl border border-line-gold bg-surface p-6 shadow-card lg:col-span-6"
              >
                <h2 className="text-2xl font-bold text-brown">Restaurant Settings</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-foreground">Restaurant name</label>
                    <input
                      value={settingsDraft.restaurantName}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, restaurantName: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground">Delivery fee (ETB)</label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.deliveryFee}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, deliveryFee: Number(e.target.value) || 0 })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground">Phone / Telebirr No.</label>
                    <input
                      value={settingsDraft.phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground">WhatsApp digits</label>
                    <input
                      value={settingsDraft.whatsapp}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground">Email</label>
                  <input
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground">Address (for Map &amp; Pickup)</label>
                  <input
                    value={settingsDraft.address}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground">Opening hours</label>
                  <input
                    value={settingsDraft.hours}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2.5 pt-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={settingsDraft.acceptingOrders}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, acceptingOrders: e.target.checked })
                    }
                    className="h-4 w-4 accent-brown"
                  />
                  <span>Accepting online orders</span>
                </label>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-gold-foreground shadow-gold hover:bg-gold-hover disabled:opacity-50"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </form>

              <div className="space-y-6 lg:col-span-6">
                <form
                  onSubmit={handleSetAdminPassword}
                  className="space-y-3 rounded-3xl border border-line-gold bg-surface p-6 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-gold" />
                      <h2 className="text-xl font-bold text-brown">Email &amp; Password Login</h2>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        hasPasswordLinked
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-gold-soft text-brown'
                      }`}
                    >
                      {hasPasswordLinked ? 'Password active' : 'Google only'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {hasPasswordLinked
                      ? `Update the password used to sign in with ${user?.email}.`
                      : `Link a password to ${user?.email} so you can log in with either Google or Email & Password. (Requires Email/Password enabled in Firebase Console → Authentication → Sign-in method.)`}
                  </p>
                  {passwordError && (
                    <p className="rounded-xl border border-crimson/35 bg-crimson/10 px-3 py-2 text-xs text-crimson">
                      {passwordError}
                    </p>
                  )}
                  {passwordSuccess && (
                    <p className="rounded-xl border border-emerald-500/35 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                      {passwordSuccess}
                    </p>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="New password (6+ chars)"
                      className="min-h-[40px] rounded-xl border border-line-gold bg-background px-3 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmAdminPassword}
                      onChange={(e) => setConfirmAdminPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="min-h-[40px] rounded-xl border border-line-gold bg-background px-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="rounded-full bg-brown px-5 py-2 text-xs font-bold text-background hover:bg-brown-light disabled:opacity-50"
                  >
                    {savingPassword
                      ? 'Saving...'
                      : hasPasswordLinked
                        ? 'Update Password'
                        : 'Enable Password Login'}
                  </button>
                </form>
                <form
                  onSubmit={handleAddGallery}
                  className="space-y-3 rounded-3xl border border-line-gold bg-surface p-6 shadow-card"
                >
                  <div className="flex items-center gap-2">
                    <ImagePlus className="h-4 w-4 text-gold" />
                    <h2 className="text-xl font-bold text-brown">Gallery Manager</h2>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={galTitle}
                      onChange={(e) => setGalTitle(e.target.value)}
                      placeholder="Photo title"
                      className="min-h-[40px] rounded-xl border border-line-gold bg-background px-3 text-sm"
                    />
                    <select
                      value={galCategory}
                      onChange={(e) =>
                        setGalCategory(e.target.value as 'Atmosphere' | 'Kurt' | 'Kitfo' | 'Tradition')
                      }
                      className="min-h-[40px] rounded-xl border border-line-gold bg-background px-3 text-sm"
                    >
                      <option value="Atmosphere">Atmosphere</option>
                      <option value="Kurt">Kurt</option>
                      <option value="Kitfo">Kitfo</option>
                      <option value="Tradition">Tradition</option>
                    </select>
                  </div>
                  <input
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    className="min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                  />
                  <input
                    value={galUrl}
                    onChange={(e) => setGalUrl(e.target.value)}
                    placeholder="Image URL (https://...)"
                    className="min-h-[40px] w-full rounded-xl border border-line-gold bg-background px-3 text-sm"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGalFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-beige file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brown"
                  />
                  <button
                    type="submit"
                    disabled={savingGal}
                    className="rounded-full bg-gold px-5 py-2 text-xs font-bold text-gold-foreground hover:bg-gold-hover"
                  >
                    {savingGal ? 'Uploading...' : 'Add Photo'}
                  </button>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
                    {gallery.map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2 text-xs"
                      >
                        <span className="truncate font-medium text-foreground">{g.title}</span>
                        {!g.id.startsWith('tf-gal-') && (
                          <button
                            type="button"
                            onClick={() => deleteGalleryItem(g.id)}
                            aria-label={`Delete ${g.title}`}
                            className="text-muted-foreground hover:text-crimson"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </form>

                <div className="rounded-3xl border border-line-gold bg-surface p-6 shadow-card">
                  <h2 className="mb-3 text-xl font-bold text-brown">Guest Reviews</h2>
                  <ul className="divide-y divide-line text-xs">
                    {reviews.map((r) => (
                      <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground">
                            {r.author} · {r.rating}/5 ({r.dish})
                          </p>
                          <p className="truncate text-muted-foreground">{r.comment}</p>
                        </div>
                        {!r.id.startsWith('tf-rev-') && (
                          <button
                            type="button"
                            onClick={() => deleteReview(r.id)}
                            aria-label={`Delete review by ${r.author}`}
                            className="shrink-0 text-muted-foreground hover:text-crimson"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order details for ${selectedOrder.orderNumber}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brown-deep/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-line-gold bg-surface shadow-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-brown px-6 py-4 text-background">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
                  Order Details
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-surface-soft p-3">
                  <dt className="text-[11px] font-semibold uppercase text-muted-foreground">
                    Customer
                  </dt>
                  <dd className="mt-1 font-bold text-brown">{selectedOrder.customerName}</dd>
                  <dd className="text-xs tabular-nums text-foreground">{selectedOrder.phone}</dd>
                </div>
                <div className="rounded-xl bg-surface-soft p-3">
                  <dt className="text-[11px] font-semibold uppercase text-muted-foreground">
                    Order Time
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {formatDateTime(selectedOrder.createdAt)}
                  </dd>
                  <dd className="text-xs font-semibold text-gold">{selectedOrder.orderType}</dd>
                </div>
                <div className="rounded-xl bg-surface-soft p-3 sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase text-muted-foreground">
                    {selectedOrder.orderType === 'Pickup' ? 'Pickup Location' : 'Delivery Address'}
                  </dt>
                  <dd className="mt-1 text-foreground">{selectedOrder.address}</dd>
                </div>
              </dl>

              <div className="border-t border-line pt-4">
                <h3 className="font-display text-xl font-bold text-brown">Ordered Items</h3>
                {loadingOrderItems ? (
                  <p className="py-4 text-xs text-muted-foreground">Loading line items...</p>
                ) : selectedOrderItems.length > 0 ? (
                  <ul className="mt-2 divide-y divide-line">
                    {selectedOrderItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="font-semibold text-foreground">
                            {item.quantity} × {item.name}
                          </p>
                          {(item.spiceLevel || item.note) && (
                            <p className="text-xs text-muted-foreground">
                              {item.spiceLevel}
                              {item.note ? ` · ${item.note}` : ''}
                            </p>
                          )}
                        </div>
                        <span className="font-semibold tabular-nums text-brown">
                          {formatETB(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-foreground">{selectedOrder.itemSummary}</p>
                )}

                <dl className="mt-3 space-y-1 border-t border-line pt-3 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <dt>Subtotal</dt>
                    <dd className="tabular-nums text-foreground">
                      {formatETB(selectedOrder.subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <dt>Delivery fee</dt>
                    <dd className="tabular-nums text-foreground">
                      {selectedOrder.orderType === 'Pickup'
                        ? 'Free (Pickup)'
                        : formatETB(selectedOrder.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-1 text-base font-bold text-brown">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatETB(selectedOrder.total)}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-line-gold bg-background p-4 text-xs">
                <p>
                  <strong className="text-brown">Payment:</strong> {selectedOrder.paymentMethod} ·{' '}
                  <span className="font-semibold text-gold">{selectedOrder.paymentStatus}</span>
                </p>
                {selectedOrder.paymentPhone && (
                  <p className="mt-1 text-muted-foreground">
                    Payment Phone: <strong className="text-foreground">{selectedOrder.paymentPhone}</strong>
                  </p>
                )}
                {selectedOrder.paymentReference && (
                  <p className="mt-1 text-muted-foreground">
                    Reference: <strong className="font-mono text-brown">{selectedOrder.paymentReference}</strong>
                  </p>
                )}
                {selectedOrder.notes && (
                  <p className="mt-2 italic text-brown">Customer Note: {selectedOrder.notes}</p>
                )}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                  Update Order Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        void updateOrderStatus(selectedOrder.id, s);
                        setSelectedOrder({ ...selectedOrder, status: s });
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selectedOrder.status === s
                          ? 'bg-brown text-background'
                          : 'border border-line-gold bg-background text-brown hover:bg-gold-soft'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

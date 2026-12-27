export const BRAND_STOREFRONT_IMAGE = '/assets/aistudio/profile_d7059fbe.webp';

export const FOOD_IMAGES = {
  heroFeast: '/src/assets/images/tina_faaya_hero_feast_1798367339669.jpg',
  kurtSpecial: '/src/assets/images/tina_faaya_kurt_special_1798367339571.jpg',
  kitfoSpecial: '/src/assets/images/tina_faaya_kitfo_special_1798367340766.jpg',
  beefTibs: '/src/assets/images/tina_faaya_tibs_skillet_1798367341001.jpg',
  doroWot: '/src/assets/images/tina_faaya_doro_wot_1798367341168.jpg',
  shiroBuna: '/src/assets/images/tina_faaya_shiro_buna_1798367342168.jpg',
  beyaynetu: '/src/assets/images/tina_faaya_beyaynetu_platter_1798371512577.jpg',
  sheklaTibs: '/src/assets/images/tina_faaya_shekla_tibs_1798371513735.jpg',
  breakfastChechebsa: '/src/assets/images/tina_faaya_breakfast_chechebsa_1798371513773.jpg',
} as const;

export type MenuCategory =
  | 'Traditional Ethiopian Specialties'
  | 'Meat Dishes'
  | 'Breakfast Menu'
  | 'Drinks';

export const MENU_CATEGORIES: MenuCategory[] = [
  'Traditional Ethiopian Specialties',
  'Meat Dishes',
  'Breakfast Menu',
  'Drinks',
];

export type FoodRequestStatus =
  | 'New'
  | 'Reviewing'
  | 'Accepted'
  | 'Completed'
  | 'Cancelled';

export const FOOD_REQUEST_STATUSES: FoodRequestStatus[] = [
  'New',
  'Reviewing',
  'Accepted',
  'Completed',
  'Cancelled',
];

export interface FoodRequestRecord {
  id: string;
  customerName: string;
  phone: string;
  requestedFood: string;
  quantity: string;
  notes: string;
  status: FoodRequestStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type OrderType = 'Pickup' | 'Delivery';

export type PaymentMethod = 'Telebirr' | 'CBE Birr' | 'Cash on Delivery';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Telebirr',
  'CBE Birr',
  'Cash on Delivery',
];

export type PaymentStatus =
  | 'Pending Payment'
  | 'Payment Submitted'
  | 'Payment Confirmed'
  | 'Preparing Order'
  | 'Ready'
  | 'Delivered';

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending Payment',
  'Payment Submitted',
  'Payment Confirmed',
  'Preparing Order',
  'Ready',
  'Delivered',
];

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

export interface MenuItemRecord {
  id: string;
  name: string;
  amharic: string;
  category: MenuCategory | string;
  description: string;
  price: number;
  available: boolean;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface ReviewRecord {
  id: string;
  author: string;
  rating: number;
  dish: string;
  comment: string;
  dateLabel: string;
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: 'Atmosphere' | 'Kurt' | 'Kitfo' | 'Tradition';
}

export interface RestaurantSettingsRecord {
  restaurantName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  deliveryFee: number;
  acceptingOrders: boolean;
}

export const DEFAULT_SETTINGS: RestaurantSettingsRecord = {
  restaurantName: 'Tina Faaya Restaurant',
  tagline: 'Authentic Kurt, Ina Kitfo & Traditional Ethiopian Cuisine',
  phone: '+251 91 124 8890',
  whatsapp: '251911248890',
  email: 'info@tinafaaya.com',
  address: '2FRJ+3RW Awasa Town, Hawassa, Ethiopia',
  hours: 'Open Daily · 09:00 AM – 10:30 PM',
  deliveryFee: 60,
  acceptingOrders: true,
};

export const SOCIAL_LINKS = {
  facebook:
    'https://www.facebook.com/100083199098666/posts/tina-faya-kurt-ena-kitfo-around-turufat-beside-the-new-rome-1960-2-kg-kurt-1900/171296722177102/',
  tiktok:
    'https://www.tiktok.com/@reviewhawassa/video/7706895463923977493?is_from_webapp=1&sender_device=pc',
  instagram: 'https://www.instagram.com/p/DYQOS_LouaI/',
} as const;

export interface SocialHighlightItem {
  id: string;
  platform: 'TikTok' | 'Instagram' | 'Facebook';
  handle: string;
  title: string;
  caption: string;
  url: string;
  embedUrl: string;
  previewImage: string;
  ctaLabel: string;
}

export const SOCIAL_HIGHLIGHTS: SocialHighlightItem[] = [
  {
    id: 'social-tiktok',
    platform: 'TikTok',
    handle: '@reviewhawassa',
    title: 'Featured Hawassa Food Review',
    caption:
      'Watch the full video spotlight of Tina Faaya’s Kurt and Ina Kitfo experience on TikTok.',
    url: SOCIAL_LINKS.tiktok,
    embedUrl: 'https://www.tiktok.com/embed/v2/7706895463923977493',
    previewImage: FOOD_IMAGES.kitfoSpecial,
    ctaLabel: 'Watch on TikTok',
  },
  {
    id: 'social-instagram',
    platform: 'Instagram',
    handle: 'Instagram Post',
    title: 'Fresh Off the Platter',
    caption:
      'See our latest photos, signature dishes, and daily moments shared directly on Instagram.',
    url: SOCIAL_LINKS.instagram,
    embedUrl: 'https://www.instagram.com/p/DYQOS_LouaI/embed/',
    previewImage: FOOD_IMAGES.kurtSpecial,
    ctaLabel: 'View on Instagram',
  },
  {
    id: 'social-facebook',
    platform: 'Facebook',
    handle: 'Facebook Post',
    title: 'Tina Faaya Kurt & Kitfo Spotlight',
    caption:
      'Check out our featured Facebook post highlighting our Turufat location and Kurt specials.',
    url: SOCIAL_LINKS.facebook,
    embedUrl: `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
      SOCIAL_LINKS.facebook
    )}&show_text=true&width=500`,
    previewImage: BRAND_STOREFRONT_IMAGE,
    ctaLabel: 'View on Facebook',
  },
];

export const INITIAL_MENU_SEED: Omit<MenuItemRecord, 'id'>[] = [
  // --- FEATURED / CHEF'S SPECIALS (Shown on Homepage) ---
  {
    name: 'Special Kurt',
    amharic: 'ቁርጥ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Prime hand-cut beef tenderloin served fresh to order with vibrant house awaze, golden senafich mustard, spicy mitmita, and soft teff injera.',
    price: 680,
    available: true,
    imageUrl: FOOD_IMAGES.kurtSpecial,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    name: 'Ina Kitfo',
    amharic: 'ኢና ክትፎ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Our signature finely minced beef gently dressed in warm niter kibbeh herb butter and aromatic mitmita, plated with snowy ayib, braised gomen, and kocho.',
    price: 650,
    available: true,
    imageUrl: FOOD_IMAGES.kitfoSpecial,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    name: 'Sizzling Beef Tibs',
    amharic: 'ጥብስ',
    category: 'Meat Dishes',
    description:
      'Golden seared beef cubes tossed in a clay skillet with caramelized red onions, jalapeño rings, fresh rosemary, and aromatic butter.',
    price: 540,
    available: true,
    imageUrl: FOOD_IMAGES.beefTibs,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    name: 'Classic Doro Wot',
    amharic: 'ዶሮ ወጥ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Tender free-range chicken drumstick and boiled egg slow-simmered in deep crimson berbere onion sauce over warm lacy teff injera with fresh ayib.',
    price: 590,
    available: true,
    imageUrl: FOOD_IMAGES.doroWot,
    isFeatured: true,
    sortOrder: 4,
  },
  {
    name: 'Golden Clay-Pot Shiro',
    amharic: 'ሽሮ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Slow-simmered roasted chickpea stew bubbling in a traditional earthen pot with garlic, ginger, and house spices beside warm teff injera.',
    price: 320,
    available: true,
    imageUrl: FOOD_IMAGES.shiroBuna,
    isFeatured: true,
    sortOrder: 5,
  },

  // --- MORE TRADITIONAL ETHIOPIAN SPECIALTIES ---
  {
    name: 'Beyaynetu Fasting Platter',
    amharic: 'በያይነቱ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'A colorful mesob platter combining red lentil misir wot, golden kik alicha, garlicky gomen, silky shiro, roasted beets, and fresh tomato salad on teff injera.',
    price: 340,
    available: true,
    imageUrl: FOOD_IMAGES.beyaynetu,
    isFeatured: false,
    sortOrder: 6,
  },
  {
    name: 'Gomen (Braised Collard Greens)',
    amharic: 'ጎመን',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Fresh highland collard greens slow-braised with garlic, ginger, sweet red onion, and mild green chili served over warm injera.',
    price: 240,
    available: true,
    imageUrl: FOOD_IMAGES.beyaynetu,
    isFeatured: false,
    sortOrder: 7,
  },
  {
    name: 'Misir Wot',
    amharic: 'ምስር ወጥ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Velvety red split lentils simmered gently in rich house berbere spice blend, caramelized onions, and warm aromatic oil.',
    price: 260,
    available: true,
    imageUrl: FOOD_IMAGES.beyaynetu,
    isFeatured: false,
    sortOrder: 8,
  },
  {
    name: 'Alicha Wot',
    amharic: 'አልጫ ወጥ',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Mild turmeric-infused yellow split pea stew cooked slowly with ginger, garlic, and herbs—comforting and delicately spiced.',
    price: 250,
    available: true,
    imageUrl: FOOD_IMAGES.beyaynetu,
    isFeatured: false,
    sortOrder: 9,
  },
  {
    name: 'Traditional Firfir',
    amharic: 'ፍርፍር',
    category: 'Traditional Ethiopian Specialties',
    description:
      'Shredded teff injera folded into rich berbere onion sauce with tomatoes, green chili, and aromatic Ethiopian spiced butter.',
    price: 290,
    available: true,
    imageUrl: FOOD_IMAGES.heroFeast,
    isFeatured: false,
    sortOrder: 10,
  },

  // --- MEAT DISHES ---
  {
    name: 'Awaze Tibs',
    amharic: 'አዋዜ ጥብስ',
    category: 'Meat Dishes',
    description:
      'Succulent diced beef seared high-heat in bold house-fermented awaze chili paste, garlic, rosemary, and caramelized onions.',
    price: 580,
    available: true,
    imageUrl: FOOD_IMAGES.beefTibs,
    isFeatured: false,
    sortOrder: 11,
  },
  {
    name: 'Shekla Tibs',
    amharic: 'ሸክላ ጥብስ',
    category: 'Meat Dishes',
    description:
      'Served sizzling inside a clay skillet over glowing embers—tender lamb and beef cubes tossed with rosemary, jalapeño, and niter kibbeh.',
    price: 690,
    available: true,
    imageUrl: FOOD_IMAGES.sheklaTibs,
    isFeatured: false,
    sortOrder: 12,
  },
  {
    name: 'Special Lamb Tibs',
    amharic: 'የበግ ጥብስ',
    category: 'Meat Dishes',
    description:
      'Choice cuts of tender lamb sautéed golden with fragrant rosemary, sweet onions, and a side of spicy awaze and warm injera.',
    price: 640,
    available: true,
    imageUrl: FOOD_IMAGES.sheklaTibs,
    isFeatured: false,
    sortOrder: 13,
  },

  // --- BREAKFAST MENU ---
  {
    name: 'Chechebsa',
    amharic: 'ጨጨብሳ',
    category: 'Breakfast Menu',
    description:
      'Crisp torn flatbread warmed in fragrant berbere-spiced butter, drizzled with pure Ethiopian honey and served with creamy fresh yogurt.',
    price: 260,
    available: true,
    imageUrl: FOOD_IMAGES.breakfastChechebsa,
    isFeatured: false,
    sortOrder: 14,
  },
  {
    name: 'Breakfast Quanta Firfir',
    amharic: 'ቁርስ ፍርፍር',
    category: 'Breakfast Menu',
    description:
      'Hearty morning injera soaked in warm savory berbere sauce with tender spiced beef strips, diced tomato, and jalapeño.',
    price: 310,
    available: true,
    imageUrl: FOOD_IMAGES.heroFeast,
    isFeatured: false,
    sortOrder: 15,
  },
  {
    name: 'Kinche',
    amharic: 'ቂንጬ',
    category: 'Breakfast Menu',
    description:
      'Warm cracked-wheat morning porridge gently tossed with clarified niter kibbeh butter and mild sea salt—simple and nourishing.',
    price: 190,
    available: true,
    imageUrl: FOOD_IMAGES.breakfastChechebsa,
    isFeatured: false,
    sortOrder: 16,
  },
  {
    name: 'Fatira',
    amharic: 'ፈጢራ',
    category: 'Breakfast Menu',
    description:
      'Golden pan-fried layered Ethiopian crepe served hot with organic highland honey and softly scrambled eggs.',
    price: 270,
    available: true,
    imageUrl: FOOD_IMAGES.breakfastChechebsa,
    isFeatured: false,
    sortOrder: 17,
  },
  {
    name: 'Special Ful',
    amharic: 'ፉል',
    category: 'Breakfast Menu',
    description:
      'Warm seasoned fava beans topped with fresh tomato, red onion, green chili, creamy yogurt, olive oil, and crusty bread rolls.',
    price: 220,
    available: true,
    imageUrl: FOOD_IMAGES.breakfastChechebsa,
    isFeatured: false,
    sortOrder: 18,
  },

  // --- DRINKS ---
  {
    name: 'Traditional Ethiopian Coffee',
    amharic: 'የጀበና ቡና',
    category: 'Drinks',
    description:
      'Freshly roasted highland beans brewed dark in a clay jebena and poured hot with classic ceramic finjal cups and aromatic rue herb.',
    price: 110,
    available: true,
    imageUrl: FOOD_IMAGES.shiroBuna,
    isFeatured: false,
    sortOrder: 19,
  },
  {
    name: 'Ethiopian Spiced Tea',
    amharic: 'የቅመም ሻይ',
    category: 'Drinks',
    description:
      'Fragrant black tea steeped with cinnamon bark, crushed cardamom pods, and warm cloves.',
    price: 85,
    available: true,
    imageUrl: FOOD_IMAGES.breakfastChechebsa,
    isFeatured: false,
    sortOrder: 20,
  },
  {
    name: 'Fresh Seasonal Juice',
    amharic: 'ፍሬሽ ጁስ',
    category: 'Drinks',
    description:
      'Chilled layered mango, avocado, and papaya spris prepared fresh to order with a bright squeeze of Ethiopian lime.',
    price: 160,
    available: true,
    imageUrl: '',
    isFeatured: false,
    sortOrder: 21,
  },
  {
    name: 'Soft Drinks',
    amharic: 'ለስላሳ መጠጥ',
    category: 'Drinks',
    description:
      'Chilled glass-bottle sparkling water, Coca-Cola, Sprite, Fanta, or non-alcoholic malt served ice cold.',
    price: 80,
    available: true,
    imageUrl: '',
    isFeatured: false,
    sortOrder: 22,
  },
  {
    name: 'Traditional Honey Tej',
    amharic: 'ጠጅ',
    category: 'Drinks',
    description:
      'Authentic Ethiopian honey beverage lightly infused with gesho leaves and served chilled in classic round flasks.',
    price: 180,
    available: true,
    imageUrl: FOOD_IMAGES.heroFeast,
    isFeatured: false,
    sortOrder: 23,
  },
];

export const DEFAULT_REVIEWS: ReviewRecord[] = [
  {
    id: 'tf-rev-1',
    author: 'Yohannes Mekonnen',
    rating: 5,
    dish: 'Special Kurt',
    comment:
      'The cleanest, freshest kurt platter I have had in years. The awaze and senafich balance every bite, and the warm dining atmosphere feels truly special.',
    dateLabel: 'December 2026',
  },
  {
    id: 'tf-rev-2',
    author: 'Blen Assefa',
    rating: 5,
    dish: 'Ina Kitfo',
    comment:
      'Rich niter kibbeh aroma, smooth homemade ayib, and generous portions. Paying via Telebirr during checkout took less than a minute.',
    dateLabel: 'December 2026',
  },
  {
    id: 'tf-rev-3',
    author: 'Kebede Tesfaye',
    rating: 5,
    dish: 'Sizzling Beef Tibs',
    comment:
      'Brought visiting family here for Sunday lunch—everyone praised the Doro Wot, Tibs, and freshly brewed coffee. Hospitality at its finest.',
    dateLabel: 'November 2026',
  },
];

export const DEFAULT_GALLERY: GalleryItemRecord[] = [
  {
    id: 'tf-gal-1',
    title: 'Signature Ethiopian Feast',
    caption: 'A generous table spread crafted for family gatherings and celebrations.',
    imageUrl: FOOD_IMAGES.heroFeast,
    category: 'Tradition',
  },
  {
    id: 'tf-gal-2',
    title: 'Prime Special Kurt',
    caption: 'Hand-selected cuts plated with ruby awaze, senafich, and mitmita.',
    imageUrl: FOOD_IMAGES.kurtSpecial,
    category: 'Kurt',
  },
  {
    id: 'tf-gal-3',
    title: 'Ina Kitfo Platter',
    caption: 'Fragrant herb-butter kitfo accompanied by fresh ayib and gomen.',
    imageUrl: FOOD_IMAGES.kitfoSpecial,
    category: 'Kitfo',
  },
  {
    id: 'tf-gal-4',
    title: 'Our Welcoming Entrance',
    caption: 'Tina Faaya Restaurant shining bright during evening celebrations.',
    imageUrl: BRAND_STOREFRONT_IMAGE,
    category: 'Atmosphere',
  },
];

export function formatETB(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} ETB`;
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  );
}

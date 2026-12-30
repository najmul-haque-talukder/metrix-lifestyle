export type CategorySlug =
  | 'polo'
  | 'tshirt'
  | 'panjabi'
  | 'shirt'
  | 'hoodie'
  | 'denim'
  | 'women'
  | 'accessories';

export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  price: number;
  comparePrice?: number;
  badge?: string;
  fabric: string;
  fit: string;
  description: string;
  image: string;
  sizes: ProductSize[];
  colors: ProductColor[];
  stock: number;
  featured?: boolean;
  hangingRack?: boolean;
  soldCount: number;
  rating: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  size: ProductSize;
  color: string;
  qty: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type UserRole = 'customer' | 'staff' | 'admin';

export interface LoginDevice {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current?: boolean;
}

export interface NavItemConfig {
  id: string;
  label: string;
  labelEn: string;
  type: 'home' | 'shop' | 'mega' | 'section' | 'url';
  target: string;
  visible: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  altPhone?: string;
  password: string;
  city: string;
  address: string;
  gender?: string;
  dob?: string;
  preferredSize?: ProductSize;
  avatarUrl?: string;
  role: UserRole;
  active?: boolean;
  permissions?: string[];
  devices?: LoginDevice[];
  phoneVerified?: boolean;
  emailVerified?: boolean;
  authProvider?: 'password' | 'google' | 'phone_otp';
  createdAt: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  deliveryZone: 'dhaka' | 'outside';
  paymentMethod: 'cod' | 'bkash' | 'nagad';
  trxId?: string;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  confirmationEmailSent?: boolean;
  confirmationEmailSentAt?: string;
  createdAt: string;
}

export interface DropEvent {
  id: string;
  day: string;
  month: string;
  title: string;
  tag: string;
  category: 'collection' | 'offer' | 'popup';
  description: string;
  image: string;
}

export interface CouponCode {
  code: string;
  percent: number;
  minOrder: number;
  active: boolean;
}

export interface SizeChartRow {
  size: string;
  chest: string;
  length: string;
  shoulder: string;
}

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'whatsapp'
  | 'tiktok'
  | 'linkedin'
  | 'twitter'
  | 'website';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  active: boolean;
}

export interface EmailTemplate {
  subject: string;
  body: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  announcement: string;
  phone: string;
  email: string;
  address: string;
  mapUrl: string;
  facebookUrl: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  whatsappUrl?: string;
  socialLinks?: SocialLink[];
  dhakaDelivery: number;
  outsideDelivery: number;
  freeDeliveryMin: number;
  heroOverlayOpacity?: number;
  logoUrl?: string;
  logoWhiteUrl?: string;
  faviconUrl?: string;
  navItems?: NavItemConfig[];
  availableTags?: string[];
  sizeChart?: SizeChartRow[];
  emailSenderName?: string;
  emailSenderAddress?: string;
  emailReplyTo?: string;
  emailTemplates?: Record<OrderStatus, EmailTemplate>;
  coupons: CouponCode[];
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  eyebrowEn: string;
  title: string;
  titleEn: string;
  highlight: string;
  highlightEn: string;
  image: string;
  ctaLabel: string;
  ctaLabelEn: string;
  ctaCategory: CategorySlug | 'all';
  active: boolean;
}

export interface RunwayPin {
  pin: number;
  productId: string;
  left: number; // % from left
  top: number; // % from top
}

export interface RunwayLook {
  id: string;
  eyebrow: string;
  eyebrowEn: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  image: string;
  category: CategorySlug | 'all';
  discountPercent: number;
  active: boolean;
  pins: RunwayPin[];
}

export interface PromoPopupConfig {
  enabled: boolean;
  eyebrow: string;
  eyebrowEn: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  image: string;
  couponCode: string;
  ctaLabel: string;
  ctaLabelEn: string;
  targetCategory: CategorySlug | 'all';
  delaySeconds: number;
  showOncePerSession: boolean;
}

export interface StyleGuide {
  id: string;
  title: string;
  tag: string;
  readTime: string;
  image: string;
  content: string;
}

export interface LookbookStory {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  date: string;
  image: string;
}

export interface AdminNotification {
  id: string;
  type: 'order' | 'lead';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  targetId?: string;
}

export type ViewMode = 'storefront' | 'shop' | 'product' | 'account' | 'admin';

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  subtitle: string;
  countLabel: string;
  image: string;
}

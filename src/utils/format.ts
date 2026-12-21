import { OrderStatus } from '../types';
import { Lang } from './i18n';

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnNumber(value: number | string): string {
  return String(value).replace(/\d/g, (d) => bnDigits[Number(d)]);
}

export function formatNumber(value: number | string, lang: Lang = 'bn'): string {
  return lang === 'en' ? String(value) : toBnNumber(value);
}

export function formatTaka(amount: number, lang: Lang = 'bn'): string {
  const formatted = Math.round(amount).toLocaleString('en-US');
  return lang === 'en' ? `৳${formatted}` : `৳${toBnNumber(formatted)}`;
}

export function getDateString(lang: Lang = 'bn'): string {
  const now = new Date();
  if (lang === 'en') {
    return now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const months = [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ];
  return `${days[now.getDay()]} ${toBnNumber(now.getDate())} ${months[now.getMonth()]}, ${toBnNumber(
    now.getFullYear()
  )} খ্রিস্টাব্দ`;
}

export function getBanglaDateString(): string {
  return getDateString('bn');
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; labelEn: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: 'পেন্ডিং',
    labelEn: 'Pending',
    badgeClass: 'bg-gold-400/20 text-gold-600 border-gold-400/40',
    dotClass: 'bg-gold-500',
  },
  confirmed: {
    label: 'কনফার্মড',
    labelEn: 'Confirmed',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  shipped: {
    label: 'শিপড',
    labelEn: 'Shipped',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  delivered: {
    label: 'ডেলিভারড',
    labelEn: 'Delivered',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  cancelled: {
    label: 'বাতিল',
    labelEn: 'Cancelled',
    badgeClass: 'bg-crimson-500/10 text-crimson-600 border-crimson-500/30',
    dotClass: 'bg-crimson-500',
  },
};

export function getOrderStatusLabel(status: OrderStatus, lang: Lang = 'bn'): string {
  return lang === 'en' ? ORDER_STATUS_META[status].labelEn : ORDER_STATUS_META[status].label;
}

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'সব কালেকশন',
  polo: 'প্রিমিয়াম পোলো',
  tshirt: 'ওভারসাইজ টি-শার্ট',
  panjabi: 'পাঞ্জাবি ও কুর্তা',
  shirt: 'ক্যাজুয়াল শার্ট',
  hoodie: 'হুডি ও উইন্টার',
  denim: 'ডেনিম ও ট্রাউজার',
  women: 'নারীদের কালেকশন',
  accessories: 'এক্সেসরিজ',
};

export const CATEGORY_LABELS_EN: Record<string, string> = {
  all: 'All Collections',
  polo: 'Premium Polo',
  tshirt: 'Oversized Tee',
  panjabi: 'Panjabi & Kurta',
  shirt: 'Casual Shirt',
  hoodie: 'Hoodie & Winter',
  denim: 'Denim & Trousers',
  women: "Women's Collection",
  accessories: 'Accessories',
};

export function getCategoryLabel(slug: string, lang: Lang = 'bn'): string {
  return lang === 'en'
    ? CATEGORY_LABELS_EN[slug] || CATEGORY_LABELS[slug] || slug
    : CATEGORY_LABELS[slug] || slug;
}

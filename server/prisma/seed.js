import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  // 0. Default Super Admin (hashed with bcrypt cost 12 — visible in users & admin_list view!)
  const adminEmail = (process.env.ADMIN_EMAIL || 'metrixjerseys@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'MetrixLifestyle2027@@';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'admin',
      active: true,
      permissions: ['products', 'orders', 'customers', 'emails', 'content', 'settings'],
    },
    create: {
      name: process.env.ADMIN_NAME || 'Metrix Lifestyle Admin',
      email: adminEmail,
      phone: process.env.ADMIN_PHONE || '01796759637',
      passwordHash: adminHash,
      city: 'ঢাকা',
      address: 'রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা',
      role: 'admin',
      active: true,
      emailVerified: true,
      phoneVerified: true,
      authProvider: 'password',
      permissions: ['products', 'orders', 'customers', 'emails', 'content', 'settings'],
      devices: [
        {
          id: 'dev-adm-1',
          device: 'Chrome · Windows (Desktop)',
          location: 'Uttara, Dhaka',
          lastActive: 'Seeded',
          current: true,
        },
      ],
    },
  });
  // 1. Store Settings (Singleton)
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      brandName: 'মেট্রিক্স লাইফস্টাইল',
      tagline: 'প্রতিদিনের স্টাইল, আপনার পরিচয়ে',
      announcement: 'শীতের নতুন ফ্লিস ও লিনেন ড্রপ লাইভ! কোড METRIX10 ব্যবহারে ১০% ছাড়',
      phone: '01796759637 / 01687897681',
      email: 'metrixjerseys@gmail.com',
      address: 'রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা',
      mapUrl: 'https://maps.app.goo.gl/YTs7kVkEty1bNJjo8',
      facebookUrl: 'https://www.facebook.com/metrixlifestyle',
      instagramUrl: 'https://www.instagram.com/',
      youtubeUrl: 'https://www.youtube.com/',
      whatsappUrl: 'https://wa.me/8801796759637',
      socialLinks: [
        { id: 'soc-fb', platform: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/metrixlifestyle', active: true },
        { id: 'soc-ig', platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/', active: true },
        { id: 'soc-yt', platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/', active: true },
        { id: 'soc-wa', platform: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/8801796759637', active: true },
      ],
      dhakaDelivery: 70,
      outsideDelivery: 130,
      freeDeliveryMin: 3000,
      heroOverlayOpacity: 25,
      logoUrl: '/images/metrix-logo.png',
      logoWhiteUrl: '/images/metrix-logo-white.png',
      faviconUrl: '/images/favicon.png',
      navItems: [
        { id: 'nav-home', label: 'হোম', labelEn: 'Home', type: 'home', target: 'storefront', visible: true },
        { id: 'nav-shop', label: 'কালেকশন', labelEn: 'Collection', type: 'shop', target: 'all', visible: true },
        { id: 'nav-mens', label: 'পুরুষদের', labelEn: 'Men', type: 'mega', target: 'mens', visible: true },
        { id: 'nav-womens', label: 'নারীদের', labelEn: 'Women', type: 'mega', target: 'womens', visible: true },
        { id: 'nav-toolbox', label: 'টুলবক্স', labelEn: 'Toolbox', type: 'mega', target: 'toolbox', visible: true },
        { id: 'nav-lookbook', label: 'লুকবুক', labelEn: 'Lookbook', type: 'section', target: 'lookbook', visible: true },
        { id: 'nav-drops', label: 'অফার ও ড্রপ', labelEn: 'Offers & Drops', type: 'section', target: 'drops', visible: true },
      ],
      availableTags: ['বেস্টসেলার', 'নতুন ড্রপ', 'ট্রেন্ডিং', 'উইন্টার এডিট', 'সিগনেচার', 'লিমিটেড', 'জনপ্রিয়', 'এডিটরস পিক', 'উৎসব এডিট'],
      sizeChart: [
        { size: 'S', chest: '৩৮ ইঞ্চি', length: '২৭ ইঞ্চি', shoulder: '১৭ ইঞ্চি' },
        { size: 'M', chest: '৪০ ইঞ্চি', length: '২৮ ইঞ্চি', shoulder: '১৮ ইঞ্চি' },
        { size: 'L', chest: '৪২ ইঞ্চি', length: '২৯ ইঞ্চি', shoulder: '১৯ ইঞ্চি' },
        { size: 'XL', chest: '৪৪ ইঞ্চি', length: '৩০ ইঞ্চি', shoulder: '২০ ইঞ্চি' },
        { size: 'XXL', chest: '৪৬ ইঞ্চি', length: '৩১ ইঞ্চি', shoulder: '২১ ইঞ্চি' },
      ],
      emailSenderName: 'Metrix Lifestyle',
      emailSenderAddress: 'metrixjerseys@gmail.com',
      emailReplyTo: 'metrixjerseys@gmail.com',
      emailTemplates: {},
    },
  });

  // 2. Coupons
  for (const c of [
    { code: 'METRIX10', percent: 10, minOrder: 1000, active: true },
    { code: 'WINTER15', percent: 15, minOrder: 2500, active: true },
  ]) {
    await prisma.coupon.upsert({ where: { code: c.code }, update: {}, create: c });
  }

  // 3. 360° Runway Combo Looks (All 7 uploaded player cutouts)
  const runwayLooks = [
    {
      id: 'look-1',
      eyebrow: 'লুক ০১',
      eyebrowEn: 'Look 01',
      title: 'মাদ্রিদ এডিট কিট',
      titleEn: 'Madrid Edition Kit',
      image: '/images/runway-look-1.png',
      category: 'polo',
      discountPercent: 10,
      sortOrder: 1,
      pins: [
        { pin: 1, productId: 'mx-p-101', left: 50, top: 31 },
        { pin: 2, productId: 'mx-p-106', left: 48, top: 58 },
        { pin: 3, productId: 'mx-p-102', left: 66, top: 82 },
      ],
    },
    {
      id: 'look-2',
      eyebrow: 'লুক ০২',
      eyebrowEn: 'Look 02',
      title: 'বার্সা স্টুডিও এডিট',
      titleEn: 'Barca Studio Edit',
      image: '/images/runway-look-2.png',
      category: 'tshirt',
      discountPercent: 10,
      sortOrder: 2,
      pins: [
        { pin: 1, productId: 'mx-p-103', left: 56, top: 31 },
        { pin: 2, productId: 'mx-p-106', left: 50, top: 53 },
        { pin: 3, productId: 'mx-p-109', left: 26, top: 54 },
      ],
    },
    {
      id: 'look-3',
      eyebrow: 'লুক ০৩',
      eyebrowEn: 'Look 03',
      title: 'জার্মানি এডিট কিট',
      titleEn: 'Germany Edition Kit',
      image: '/images/runway-look-3.png',
      category: 'tshirt',
      discountPercent: 12,
      sortOrder: 3,
      pins: [
        { pin: 1, productId: 'mx-p-102', left: 48, top: 36 },
        { pin: 2, productId: 'mx-p-106', left: 48, top: 58 },
        { pin: 3, productId: 'mx-p-110', left: 41, top: 72 },
      ],
    },
    {
      id: 'look-4',
      eyebrow: 'লুক ০৪',
      eyebrowEn: 'Look 04',
      title: 'জুনিয়র ইয়েলো কিট #৮',
      titleEn: 'Junior Yellow Kit #8',
      image: '/images/runway-look-4.png',
      category: 'tshirt',
      discountPercent: 10,
      sortOrder: 4,
      pins: [
        { pin: 1, productId: 'mx-p-104', left: 72, top: 34 },
        { pin: 2, productId: 'mx-p-106', left: 56, top: 53 },
        { pin: 3, productId: 'mx-p-109', left: 62, top: 79 },
      ],
    },
    {
      id: 'look-5',
      eyebrow: 'লুক ০৫',
      eyebrowEn: 'Look 05',
      title: 'রয়্যাল ব্লু কিডস কিট',
      titleEn: 'Royal Blue Kids Kit',
      image: '/images/runway-look-5.png',
      category: 'tshirt',
      discountPercent: 10,
      sortOrder: 5,
      pins: [
        { pin: 1, productId: 'mx-p-101', left: 54, top: 36 },
        { pin: 2, productId: 'mx-p-106', left: 47, top: 55 },
        { pin: 3, productId: 'mx-p-102', left: 71, top: 77 },
      ],
    },
    {
      id: 'look-6',
      eyebrow: 'লুক ০৬',
      eyebrowEn: 'Look 06',
      title: 'পাইনড্রো গ্রিন কিট #১২',
      titleEn: 'Pindro Green Kit #12',
      image: '/images/runway-look-6.png',
      category: 'polo',
      discountPercent: 12,
      sortOrder: 6,
      pins: [
        { pin: 1, productId: 'mx-p-101', left: 66, top: 32 },
        { pin: 2, productId: 'mx-p-106', left: 59, top: 53 },
        { pin: 3, productId: 'mx-p-109', left: 66, top: 81 },
      ],
    },
    {
      id: 'look-7',
      eyebrow: 'লুক ০৭',
      eyebrowEn: 'Look 07',
      title: 'কোয়ান্টাম ক্রিমসন কিট',
      titleEn: 'Quantum Crimson Kit',
      image: '/images/runway-look-7.png',
      category: 'shirt',
      discountPercent: 10,
      sortOrder: 7,
      pins: [
        { pin: 1, productId: 'mx-p-105', left: 53, top: 33 },
        { pin: 2, productId: 'mx-p-113', left: 50, top: 55 },
        { pin: 3, productId: 'mx-p-114', left: 56, top: 86 },
      ],
    },
  ];
  for (const look of runwayLooks) {
    await prisma.runwayLook.upsert({ where: { id: look.id }, update: {}, create: look });
  }

  console.log('✓ Prisma seed completed (Admin, StoreSettings, Coupons, 7 RunwayLooks)');
}

main()
  .catch((err) => {
    console.error('Prisma seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

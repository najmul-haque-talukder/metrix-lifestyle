# Metrix Lifestyle — Prisma ORM Setup Guide

আপনার ব্যাকএন্ডে (`server/`) এখন **Prisma ORM** সম্পূর্ণ কনফিগার করা হয়েছে এবং নতুন **`RunwayLook` (৩৬০° রানওয়ে কম্বো মডেল)** টেবিলসহ **মোট ১৪টি PostgreSQL টেবিল** ম্যাপ করা হয়েছে।

## ১. ইনস্টল ও Prisma Client জেনারেট করুন
```bash
cd server
npm install
npm run prisma:generate
```

## ২. ডাটাবেস স্কিমা সিঙ্ক ও সিড করুন
`server/.env` ফাইলে আপনার আসল `DATABASE_URL` সেট করে চালান:
```bash
# সরাসরি PostgreSQL-এ সব ১৪টি টেবিল সিঙ্ক করুন
npm run prisma:push

# অথবা প্রোডাকশন মাইগ্রেশন তৈরি করুন
npm run prisma:migrate

# StoreSettings, Coupons ও ৭টি RunwayLook সিড করুন
npm run prisma:seed
```

## ৩. ভিজ্যুয়াল ডাটাবেস ড্যাশবোর্ড (Prisma Studio)
```bash
npm run prisma:studio
```
ব্রাউজারে `http://localhost:5555`-এ সব টেবিল, অর্ডার, ইউজার, প্রোডাক্ট ও রানওয়ে মডেল সরাসরি দেখতে ও এডিট করতে পারবেন!

## ৪. কোডে ব্যবহার (`server/lib/prisma.js`)
```js
import prisma from './lib/prisma.js';

const looks = await prisma.runwayLook.findMany({
  where: { active: true },
  orderBy: { sortOrder: 'asc' },
});
```

## ৫. ফাইলসমূহ
- `server/prisma/schema.prisma` — ১৪টি টেবিলের পূর্ণাঙ্গ স্কিমা (`User`, `OtpVerification`, `Product`, `Order`, `OrderItem`, `HeroSlide`, `RunwayLook`, `PromoPopup`, `Coupon`, `Drop`, `StyleGuide`, `LookbookStory`, `AdminNotification`, `StoreSettings`)
- `server/prisma/seed.js` — Prisma সিড স্ক্রিপ্ট (৭টি রানওয়ে মডেলসহ)
- `server/lib/prisma.js` — সিঙ্গলটন `PrismaClient` এক্সপোর্ট

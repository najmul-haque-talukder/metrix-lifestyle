# Metrix Lifestyle — PostgreSQL Setup Guide

এই প্রজেক্টের জন্য সম্পূর্ণ **PostgreSQL** স্কিমা, সিড ডেটা এবং **Express + `pg` REST API** তৈরি করে দেওয়া হয়েছে।

## ১. ডাটাবেস তৈরি করুন (Local PostgreSQL / Neon / Railway / Render)
```bash
createdb metrix_lifestyle
psql -d metrix_lifestyle -f database/schema.sql
psql -d metrix_lifestyle -f database/seed.sql
```

## ২. API সার্ভার চালু করুন
```bash
cd server
cp .env.example .env
# .env ফাইলে আপনার আসল DATABASE_URL দিন:
# DATABASE_URL=postgresql://postgres:password@localhost:5432/metrix_lifestyle
npm install
npm run dev
```

সার্ভার চালু হলে টেস্ট করুন:
`http://localhost:5000/api/health` → `{ "ok": true, "database": "postgresql" }`

## ৩. অন্তর্ভুক্ত টেবিলসমূহ (`database/schema.sql`)
- `users` (গ্রাহক ও অ্যাডমিন অ্যাকাউন্ট — `bcrypt` পাসওয়ার্ড হ্যাশসহ)
- `products` (পণ্য, স্টক, সাইজ, কালার, হ্যাংগার র‍্যাক ফ্ল্যাগ)
- `orders` ও `order_items` (অর্ডার, ট্রানজেকশন ও কনফার্মেশন ইমেইল স্ট্যাটাস)
- `hero_slides` (ডায়নামিক হিরো স্লাইডার)
- `promo_popup` (প্রোমোশনাল পপ-আপ কনফিগ)
- `coupons` (ডিসকাউন্ট কোড)
- `drops` (আসন্ন ড্রপ ও ইভেন্ট)
- `store_settings` (ব্র্যান্ড, ফোন, ঠিকানা, গুগল ম্যাপস লিংক, ডেলিভারি চার্জ)

# Metrix Lifestyle — PostgreSQL & Production API Setup

এই প্রজেক্টের জন্য সম্পূর্ণ **PostgreSQL** স্কিমা, ফুল সিড ডেটা এবং **Express + `pg` REST API** আপডেট করে দেওয়া হয়েছে।

## ১. ডাটাবেস তৈরি ও সিড করুন (Local / Neon / Railway / Render / Supabase)
```bash
createdb metrix_lifestyle
psql -d metrix_lifestyle -f database/schema.sql
psql -d metrix_lifestyle -f database/seed.sql
```
> পুরনো ডাটাবেস থাকলে `schema.sql` পুনরায় রান করলেও কোনো ডেটা হারাবে না—সব নতুন কলাম ও ইনডেক্স `IF NOT EXISTS` দিয়ে নিরাপদে যোগ হবে।

## ২. API সার্ভার চালু করুন
```bash
cd server
cp .env.example .env
# .env ফাইলে আপনার আসল DATABASE_URL ও JWT_SECRET দিন:
# DATABASE_URL=postgresql://postgres:password@localhost:5432/metrix_lifestyle
# JWT_SECRET=your_long_random_secret
npm install
npm run dev
```

সার্ভার চালু হলে টেস্ট করুন:
`http://localhost:5000/api/health` → `{ "ok": true, "database": "postgresql" }`

## ৩. অন্তর্ভুক্ত টেবিলসমূহ (মোট ১৩টি টেবিল — `database/schema.sql`)
- `users` — গ্রাহক, স্টাফ ও অ্যাডমিন অ্যাকাউন্ট (`customer`/`staff`/`admin`, `bcrypt`, `permissions`, `devices`, `avatar_url`, `phone_verified`, `email_verified`, ডুপ্লিকেট-প্রুফ ইউনিক ইনডেক্স)
- `otp_verifications` — সাইন-আপ, ফোন OTP লগইন ও পাসওয়ার্ড রিসেটের বাধ্যতামূলক ৬ সংখ্যার OTP হ্যাশ ও এক্সপায়ারি
- `products` — সব ১৪টি সিড পণ্য, স্টক, সাইজ, কালার, হ্যাংগার র‍্যাক ফ্ল্যাগ
- `orders` ও `order_items` — অর্ডার, ট্রানজেকশন, কনফার্মেশন ইমেইল স্ট্যাটাস
- `hero_slides` — ডায়নামিক হিরো স্লাইডার (বাংলা/ইংরেজি + অ্যাক্টিভ/অর্ডার)
- `promo_popup` — প্রোমোশনাল পপ-আপ কনফিগ
- `coupons` — ডিসকাউন্ট কোড
- `drops` — আসন্ন ড্রপ ও ইভেন্ট
- `style_guides` — "কেনার আগে জানুন" ৭টি গাইড
- `lookbook_stories` — "একটা স্টাইল কাহিনী" ৪টি স্টোরি
- `admin_notifications` — নতুন অর্ডার ও লিড নোটিফিকেশন
- `store_settings` — ব্র্যান্ড, লোগো/ফেভিকন, `social_links`, `nav_items`, `available_tags`, `size_chart`, ইমেইল টেমপ্লেট ও ডেলিভারি চার্জ

## ৪. প্রধান API এন্ডপয়েন্টসমূহ (`server/index.js`)
- **Auth & OTP**: `POST /api/auth/otp/send`, `POST /api/auth/otp/verify`, `POST /api/auth/register` (OTP বাধ্যতামূলক), `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/reset-password`, `GET /api/auth/me`
- **Users / Admins**: `GET/POST /api/users`, `PUT/DELETE /api/users/:id`
- **Catalog**: `GET/POST/PUT/DELETE /api/products`, `GET/POST/PUT/DELETE /api/coupons`
- **Orders**: `GET/POST /api/orders`, `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/email-sent`, `DELETE /api/orders/:id`
- **CMS & Settings**: `GET/PUT /api/settings`, `GET/POST/PUT/DELETE /api/slides`, `GET/PUT /api/popup`, `GET/POST/PUT/DELETE /api/drops`, `GET/POST/PUT/DELETE /api/guides`, `GET/POST/PUT/DELETE /api/stories`, `GET/POST/PATCH /api/notifications`

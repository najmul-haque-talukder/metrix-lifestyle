# Metrix Lifestyle — PostgreSQL & Production API Setup

এই প্রজেক্টের জন্য সম্পূর্ণ **PostgreSQL** স্কিমা, ফুল সিড ডেটা এবং **Express + `pg` REST API** আপডেট করে দেওয়া হয়েছে।

## ১. ডাটাবেস তৈরি ও সিড করুন (Local / Neon / Railway / Render / Supabase)
```bash
createdb metrix_lifestyle
psql -d metrix_lifestyle -f database/schema.sql
psql -d metrix_lifestyle -f database/seed.sql
```
> পুরনো ডাটাবেস থাকলে `schema.sql` পুনরায় রান করলেও কোনো ডেটা হারাবে না—সব নতুন কলাম ও ইনডেক্স `IF NOT EXISTS` দিয়ে নিরাপদে যোগ হবে।

## ২. API সার্ভার ও প্রথম অ্যাডমিন চালু করুন
```bash
cd server
cp .env.example .env
# .env ফাইলে অবশ্যই দিন:
# NODE_ENV=production
# DATABASE_URL=postgresql://postgres:password@localhost:5432/metrix_lifestyle
# JWT_SECRET=<কমপক্ষে ৩২ অক্ষরের র‍্যান্ডম স্ট্রিং>
# CORS_ORIGIN=https://your-domain.com
# BULKSMSBD_API_KEY=<লাইভ SMS OTP API key>
# BULKSMSBD_SENDER_ID=<approved sender ID>
# GOOGLE_CLIENT_ID=<Google OAuth Client ID>
# ADMIN_EMAIL=... এবং ADMIN_PASSWORD=... (কমপক্ষে ১০ অক্ষর)
npm install
npm run create-admin
npm start
```

সার্ভার চালু হলে টেস্ট করুন:
`http://localhost:5000/api/health` → `{ "ok": true, "database": "postgresql", "mode": "production", "smsConfigured": true }`

## নিরাপত্তা ফিচারসমূহ (Production Hardened)
- **JWT + bcrypt (cost 12)**: সব অ্যাডমিন/স্টাফ ও মিউটেটিং এন্ডপয়েন্ট `requireAuth` + `requireAdmin` / `requireSuperAdmin` দিয়ে লক করা।
- **Strict Production Startup**: `NODE_ENV=production`-এ `JWT_SECRET` না থাকলে বা দুর্বল হলে সার্ভার স্টার্ট হবে না।
- **Rate Limiting & Security Headers**: `/api/auth/*` IP-ভিত্তিক রেট লিমিটেড এবং `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` চালু।
- **Real SMS OTP (BulkSMSBD)**: প্রোডাকশনে কোনো ডেমো OTP রিটার্ন করে না—সরাসরি SMS গেটওয়ের মাধ্যমে OTP পাঠায় এবং `SHA-256` হ্যাশ ও ৫ মিনিটের TTL দিয়ে যাচাই করে।
- **Server-side Google ID Token Verification**: Google টোকেন `oauth2.googleapis.com/tokeninfo` দিয়ে যাচাই ও `aud` চেক করে।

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

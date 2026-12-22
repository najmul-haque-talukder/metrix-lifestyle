-- =====================================================================
-- Metrix Lifestyle — Production PostgreSQL Schema
-- Compatible with PostgreSQL 14+ (Local, Neon, Railway, Render, Supabase)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS (Customers & Admins)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  phone VARCHAR(30) NOT NULL,
  password_hash TEXT NOT NULL,
  city VARCHAR(80) DEFAULT 'ঢাকা',
  address TEXT DEFAULT '',
  role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  subtitle VARCHAR(220) DEFAULT '',
  category VARCHAR(40) NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  compare_price INTEGER,
  badge VARCHAR(60),
  fabric VARCHAR(180) DEFAULT '',
  fit VARCHAR(120) DEFAULT '',
  description TEXT DEFAULT '',
  image TEXT NOT NULL,
  sizes JSONB NOT NULL DEFAULT '["S","M","L","XL"]'::jsonb,
  -- Supports per-color images: [{"name":"Pine Green","hex":"#14332b","image":"/images/prod-polo.jpg"}]
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  hanging_rack BOOLEAN NOT NULL DEFAULT TRUE,
  sold_count INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) NOT NULL DEFAULT 5.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(30) PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(120) NOT NULL,
  email VARCHAR(160),
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(80) NOT NULL,
  delivery_zone VARCHAR(20) NOT NULL CHECK (delivery_zone IN ('dhaka', 'outside')),
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cod', 'bkash', 'nagad')),
  trx_id VARCHAR(80),
  subtotal INTEGER NOT NULL,
  delivery_charge INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  notes TEXT,
  confirmation_email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  confirmation_email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id VARCHAR(30) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id VARCHAR(40) REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(180) NOT NULL,
  image TEXT,
  price INTEGER NOT NULL,
  size VARCHAR(10) NOT NULL,
  color VARCHAR(60) NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0)
);

-- 5. HERO SLIDES
CREATE TABLE IF NOT EXISTS hero_slides (
  id VARCHAR(40) PRIMARY KEY,
  eyebrow VARCHAR(180) NOT NULL,
  eyebrow_en VARCHAR(180) DEFAULT '',
  title VARCHAR(180) NOT NULL,
  title_en VARCHAR(180) DEFAULT '',
  highlight VARCHAR(120) DEFAULT '',
  highlight_en VARCHAR(120) DEFAULT '',
  image TEXT NOT NULL,
  cta_label VARCHAR(80) DEFAULT 'কালেকশন দেখুন',
  cta_label_en VARCHAR(80) DEFAULT 'Explore Collection',
  cta_category VARCHAR(40) DEFAULT 'all',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 6. PROMOTIONAL POPUP CONFIG (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS promo_popup (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  eyebrow VARCHAR(120) NOT NULL,
  eyebrow_en VARCHAR(120) DEFAULT '',
  title VARCHAR(180) NOT NULL,
  title_en VARCHAR(180) DEFAULT '',
  description TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  image TEXT NOT NULL,
  coupon_code VARCHAR(40) DEFAULT '',
  cta_label VARCHAR(80) DEFAULT 'এখনই শপিং করুন',
  cta_label_en VARCHAR(80) DEFAULT 'Shop Now',
  target_category VARCHAR(40) DEFAULT 'all',
  delay_seconds INTEGER NOT NULL DEFAULT 4,
  show_once_per_session BOOLEAN NOT NULL DEFAULT TRUE
);

-- 7. COUPONS
CREATE TABLE IF NOT EXISTS coupons (
  code VARCHAR(40) PRIMARY KEY,
  percent INTEGER NOT NULL CHECK (percent BETWEEN 1 AND 90),
  min_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. DROPS & EVENTS
CREATE TABLE IF NOT EXISTS drops (
  id VARCHAR(40) PRIMARY KEY,
  day VARCHAR(10) NOT NULL,
  month VARCHAR(30) NOT NULL,
  title VARCHAR(180) NOT NULL,
  tag VARCHAR(60) DEFAULT '',
  category VARCHAR(20) NOT NULL CHECK (category IN ('collection', 'offer', 'popup')),
  description TEXT DEFAULT '',
  image TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. STYLE GUIDES ("কেনার আগে জানুন")
CREATE TABLE IF NOT EXISTS style_guides (
  id VARCHAR(40) PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  tag VARCHAR(60) DEFAULT '',
  read_time VARCHAR(40) DEFAULT '৩ মিনিট পড়া',
  image TEXT NOT NULL,
  content TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. LOOKBOOK STORIES ("একটা স্টাইল কাহিনী")
CREATE TABLE IF NOT EXISTS lookbook_stories (
  id VARCHAR(40) PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  subtitle TEXT DEFAULT '',
  author VARCHAR(120) DEFAULT 'মেট্রিক্স এডিটোরিয়াল',
  date_label VARCHAR(60) DEFAULT '',
  image TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. ADMIN NOTIFICATIONS (New Orders & Leads)
CREATE TABLE IF NOT EXISTS admin_notifications (
  id VARCHAR(60) PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('order', 'lead')),
  title VARCHAR(220) NOT NULL,
  message TEXT NOT NULL,
  target_id VARCHAR(60),
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. STORE SETTINGS (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand_name VARCHAR(120) NOT NULL,
  tagline VARCHAR(180) DEFAULT '',
  announcement TEXT DEFAULT '',
  phone VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL,
  address TEXT NOT NULL,
  map_url TEXT NOT NULL,
  facebook_url TEXT NOT NULL,
  instagram_url TEXT DEFAULT '',
  youtube_url TEXT DEFAULT '',
  whatsapp_url TEXT DEFAULT '',
  dhaka_delivery INTEGER NOT NULL DEFAULT 70,
  outside_delivery INTEGER NOT NULL DEFAULT 130,
  free_delivery_min INTEGER NOT NULL DEFAULT 0,
  hero_overlay_opacity INTEGER NOT NULL DEFAULT 25,
  logo_url TEXT DEFAULT '/images/metrix-logo.png',
  logo_white_url TEXT DEFAULT '/images/metrix-logo-white.png',
  favicon_url TEXT DEFAULT '/images/favicon.png',
  nav_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  available_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  size_chart JSONB NOT NULL DEFAULT '[]'::jsonb,
  email_sender_name VARCHAR(120) DEFAULT 'Metrix Lifestyle',
  email_sender_address VARCHAR(160) DEFAULT 'metrixjerseys@gmail.com',
  email_reply_to VARCHAR(160) DEFAULT 'metrixjerseys@gmail.com',
  email_templates JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read ON admin_notifications(read);
CREATE INDEX IF NOT EXISTS idx_style_guides_order ON style_guides(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_lookbook_stories_order ON lookbook_stories(sort_order ASC);

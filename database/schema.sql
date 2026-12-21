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

-- 9. STORE SETTINGS (Singleton row id = 1)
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
  dhaka_delivery INTEGER NOT NULL DEFAULT 70,
  outside_delivery INTEGER NOT NULL DEFAULT 130,
  free_delivery_min INTEGER NOT NULL DEFAULT 3000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

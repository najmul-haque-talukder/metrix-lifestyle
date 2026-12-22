-- =====================================================================
-- Metrix Lifestyle — Idempotent Upgrade Migration
-- Run this ONLY if you previously applied an older schema.sql
-- =====================================================================

ALTER TABLE store_settings
  ADD COLUMN IF NOT EXISTS instagram_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS youtube_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS whatsapp_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS hero_overlay_opacity INTEGER NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '/images/metrix-logo.png',
  ADD COLUMN IF NOT EXISTS logo_white_url TEXT DEFAULT '/images/metrix-logo-white.png',
  ADD COLUMN IF NOT EXISTS favicon_url TEXT DEFAULT '/images/favicon.png',
  ADD COLUMN IF NOT EXISTS nav_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS available_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS size_chart JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS email_sender_name VARCHAR(120) DEFAULT 'Metrix Lifestyle',
  ADD COLUMN IF NOT EXISTS email_sender_address VARCHAR(160) DEFAULT 'metrixjerseys@gmail.com',
  ADD COLUMN IF NOT EXISTS email_reply_to VARCHAR(160) DEFAULT 'metrixjerseys@gmail.com',
  ADD COLUMN IF NOT EXISTS email_templates JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS email VARCHAR(160),
  ADD COLUMN IF NOT EXISTS confirmation_email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS confirmation_email_sent_at TIMESTAMPTZ;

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

CREATE TABLE IF NOT EXISTS admin_notifications (
  id VARCHAR(60) PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('order', 'lead')),
  title VARCHAR(220) NOT NULL,
  message TEXT NOT NULL,
  target_id VARCHAR(60),
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

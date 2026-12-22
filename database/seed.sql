-- =====================================================================
-- Metrix Lifestyle — Initial PostgreSQL Seed Data
-- =====================================================================

-- Store Settings (Singleton)
INSERT INTO store_settings (
  id, brand_name, tagline, announcement, phone, email, address, map_url, facebook_url,
  instagram_url, youtube_url, whatsapp_url,
  dhaka_delivery, outside_delivery, free_delivery_min, hero_overlay_opacity,
  logo_url, logo_white_url, favicon_url,
  email_sender_name, email_sender_address, email_reply_to
) VALUES (
  1,
  'মেট্রিক্স লাইফস্টাইল',
  'প্রতিদিনের স্টাইল, আপনার পরিচয়ে',
  'শীতের নতুন ফ্লিস ও লিনেন ড্রপ লাইভ! কোড METRIX10 ব্যবহারে ১০% ছাড়',
  '01796759637 / 01687897681',
  'metrixjerseys@gmail.com',
  'রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা',
  'https://maps.app.goo.gl/YTs7kVkEty1bNJjo8',
  'https://www.facebook.com/metrixlifestyle',
  'https://www.instagram.com/',
  'https://www.youtube.com/',
  'https://wa.me/8801796759637',
  70, 130, 3000, 35,
  '/images/metrix-logo.png', '/images/metrix-logo-white.png', '/images/favicon.png',
  'Metrix Lifestyle', 'metrixjerseys@gmail.com', 'metrixjerseys@gmail.com'
) ON CONFLICT (id) DO NOTHING;

-- Coupons
INSERT INTO coupons (code, percent, min_order, active) VALUES
  ('METRIX10', 10, 1000, TRUE),
  ('WINTER15', 15, 2500, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Hero Slides
INSERT INTO hero_slides (id, eyebrow, eyebrow_en, title, title_en, highlight, highlight_en, image, cta_label, cta_label_en, cta_category, sort_order, active) VALUES
  ('hs-1', 'মেট্রিক্স লাইফস্টাইল · শীত-বসন্ত কালেকশন ’২৬', 'Metrix Lifestyle · Winter–Spring Collection ’26', 'প্রতিদিনের স্টাইল', 'Everyday Style,', 'আপনার পরিচয়ে', 'Your Identity', '/images/hero-banner.jpg', 'কালেকশন দেখুন', 'Explore Collection', 'all', 1, TRUE),
  ('hs-2', 'নতুন ড্রপ · ২৪০ জিএসএম হেভিওয়েট', 'New Drop · 240 GSM Heavyweight', 'হেরিটেজ লিনেন ও', 'Heritage Linen &', 'পাঞ্জাবি সিরিজ', 'Panjabi Series', '/images/lookbook-story.jpg', 'পাঞ্জাবি দেখুন', 'Shop Panjabi', 'panjabi', 2, TRUE),
  ('hs-3', 'লিমিটেড এডিট · ঢাকা এডিটোরিয়াল', 'Limited Edit · Dhaka Editorial', 'মিনিমাল কাটিংয়ে', 'Refined Cuts,', 'আধুনিক ফ্যাশন', 'Modern Fashion', '/images/cat-mens.jpg', 'শার্ট ও ওভারশার্ট', 'Shop Shirts', 'shirt', 3, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Promo Popup
INSERT INTO promo_popup (
  id, enabled, eyebrow, eyebrow_en, title, title_en, description, description_en,
  image, coupon_code, cta_label, cta_label_en, target_category, delay_seconds, show_once_per_session
) VALUES (
  1, TRUE,
  'বিশেষ স্বাগতম অফার', 'Exclusive Welcome Offer',
  'প্রথম অর্ডারে ১০% ছাড়!', 'Get 10% OFF Your First Order!',
  'চেকআউটে নিচের কোডটি ব্যবহার করুন এবং সারা বাংলাদেশে ক্যাশ অন ডেলিভারি ও ৭ দিনের সহজ এক্সচেঞ্জ উপভোগ করুন।',
  'Use the promo code below at checkout and enjoy nationwide cash on delivery with easy 7-day exchanges.',
  '/images/prod-polo.jpg', 'METRIX10',
  'এখনই শপিং করুন', 'Shop Now', 'all', 4, TRUE
) ON CONFLICT (id) DO NOTHING;

-- Products
INSERT INTO products (id, name, subtitle, category, price, compare_price, badge, fabric, fit, description, image, sizes, colors, stock, featured, hanging_rack, sold_count, rating) VALUES
  ('mx-p-101', 'পাইন গ্রিন গোল্ড-টিপ পোলো', 'প্রিমিয়াম কটন পিক নিট পোলো', 'polo', 1290, 1550, 'বেস্টসেলার', '১০০% কম্বেড কটন পিক (২২০ GSM)', 'রেগুলার টেইলর্ড ফিট', 'বাংলাদেশের আবহাওয়ার জন্য বিশেষভাবে তৈরি ব্রিদেবল কটন পিক পোলো।', '/images/prod-polo.jpg', '["S","M","L","XL","XXL"]'::jsonb, '[{"name":"পাইন গ্রিন","hex":"#14332b"},{"name":"চারকোল ব্ল্যাক","hex":"#1f2421"}]'::jsonb, 38, TRUE, TRUE, 142, 4.9),
  ('mx-p-102', 'মেট্রিক্স ড্রপ-শোল্ডার ওভারসাইজ টি', 'জিওমেট্রিক এমব্লেম হেভিওয়েট টি-শার্ট', 'tshirt', 890, 1100, 'নতুন ড্রপ', '১০০% ফ্রেঞ্চ টেরি কটন (২৪০ GSM)', 'ওভারসাইজ ড্রপ শোল্ডার', 'মোটা ও নরম ২৪০ জিএসএম কটন জার্সিতে তৈরি ওভারসাইজ টি-শার্ট।', '/images/prod-tee.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"চারকোল","hex":"#26282a"},{"name":"অলিভ","hex":"#3d4f3d"}]'::jsonb, 52, TRUE, TRUE, 198, 4.8),
  ('mx-p-103', 'আর্টিজান কটন-লিনেন পাঞ্জাবি', 'ম্যান্ডারিন কলার পাইন পাইপিং কুর্তা', 'panjabi', 2150, 2590, 'সিগনেচার', 'ব্লেন্ডেড সুতি ও ইউরোপীয় লিনেন', 'সেমি-ফিট কনটেম্পোরারি', 'ক্রিম অফ-হোয়াইট লিনেন বডিতে গভীর পাইন-গ্রিন পাইপিংয়ের পরিমিত কারুকাজ।', '/images/prod-panjabi.jpg', '["S","M","L","XL","XXL"]'::jsonb, '[{"name":"অফ-হোয়াইট","hex":"#f4f1ea"},{"name":"পাইন গ্রিন","hex":"#14332b"}]'::jsonb, 19, TRUE, TRUE, 94, 5.0),
  ('mx-p-104', 'অ্যাম্বার মাস্টার্ড ফ্লিস হুডি', 'উইন্টার এসেনশিয়াল পুলওভার হুডি', 'hoodie', 1850, 2250, 'উইন্টার এডিট', 'ব্রাশড কটন ফ্লিস (৩৪০ GSM)', 'রিল্যাক্সড বক্সি ফিট', 'শীতের সকাল ও রাতের ভ্রমণের জন্য ভারী ৩৪০ জিএসএম ফ্লিস হুডি।', '/images/prod-hoodie.jpg', '["M","L","XL","XXL"]'::jsonb, '[{"name":"মাস্টার্ড গোল্ড","hex":"#d89f3c"},{"name":"ফরেস্ট ডার্ক","hex":"#102420"}]'::jsonb, 7, TRUE, TRUE, 76, 4.9),
  ('mx-p-105', 'ক্রিমসন কিউবান কলার লিনেন শার্ট', 'সামার ক্যাম্প কলার রিল্যাক্সড শার্ট', 'shirt', 1490, 1790, 'ট্রেন্ডিং', '১০০% ওয়াশড ব্রেথেবল লিনেন', 'রিল্যাক্সড রিসোর্ট ফিট', 'সমুদ্র সৈকত বা শহরের ক্যাজুয়াল বিকেলের জন্য দারুণ মানানসই কিউবান কলার শার্ট।', '/images/prod-shirt.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"ব্রিক ক্রিমসন","hex":"#8f2d2d"},{"name":"সেজ গ্রিন","hex":"#4f685f"}]'::jsonb, 26, TRUE, TRUE, 112, 4.7),
  ('mx-p-106', 'ইন্ডিগো রিল্যাক্সড ফিট ডেনিম', 'স্ট্রেচ টেইলর্ড এভরিডে জিন্স', 'denim', 1990, 2400, 'জনপ্রিয়', '১২ আউন্স কটন-ইলাস্টেন ডেনিম', 'রিল্যাক্সড টেপার্ড ফিট', 'সারা দিন পরে থাকার উপযোগী আরামদায়ক স্ট্রেচ ডেনিম।', '/images/prod-denim.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"স্লেট ইন্ডিগো","hex":"#34475a"}]'::jsonb, 31, FALSE, TRUE, 89, 4.8)
ON CONFLICT (id) DO NOTHING;

-- Style Guides ("কেনার আগে জানুন")
INSERT INTO style_guides (id, title, tag, read_time, image, content, sort_order) VALUES
  ('sg-1', 'অফিস থেকে আড্ডা: স্মার্ট ক্যাজুয়াল লেয়ারিংয়ের সম্পূর্ণ গাইড', 'স্টাইল গাইড', '৫ মিনিট পড়া', '/images/cat-mens.jpg', 'ভেতরে সলিড ক্রিম/সাদা কটন টি-শার্টের ওপর পাইন-গ্রিন বা অলিভ লিনেন ওভারশার্ট পরলে অফিস ও আড্ডা—সবখানেই মানানসই।', 1),
  ('sg-2', 'জিএসএম (GSM) কী? কোন ঋতুতে কোন কাপড় বেছে নেবেন', 'ফ্যাব্রিক', '৪ মিনিট পড়া', '/images/prod-tee.jpg', '১৬০–১৮০ GSM গরমের জন্য, ২২০ GSM পোলো, ২৪০ GSM ওভারসাইজ টি-শার্ট এবং ৩৪০ GSM শীতের হুডির জন্য সেরা।', 2),
  ('sg-3', 'কটন-লিনেন পাঞ্জাবির রঙ ও আকার দীর্ঘদিন নতুনের মতো রাখার টিপস', 'কেয়ার গাইড', '৪ মিনিট পড়া', '/images/prod-panjabi.jpg', 'ঠান্ডা পানিতে উল্টো করে হালকা ডিটারজেন্টে ধুয়ে ছায়ায় শুকিয়ে নিন এবং কম তাপে ইস্ত্রি করুন।', 3)
ON CONFLICT (id) DO NOTHING;

-- Lookbook Stories ("একটা স্টাইল কাহিনী")
INSERT INTO lookbook_stories (id, title, subtitle, author, date_label, image, sort_order) VALUES
  ('lb-1', 'সিলেটের কুয়াশা ও লিনেনের ছোঁয়া', 'শীতের ভোরে সবুজ চা বাগান আর হালকা কুয়াশার মাঝে আমাদের হেরিটেজ পাঞ্জাবি ও ওভারশার্ট কালেকশনের গল্প।', 'মেট্রিক্স এডিটোরিয়াল', 'ডিসেম্বর ২০২৬', '/images/lookbook-story.jpg', 1),
  ('lb-2', 'পুরান ঢাকার টেরাকোটা ও আধুনিক মিনিমালিজম', 'ইতিহাসের রঙের সাথে গভীর পাইন-গ্রিন লিনেন ওভারশার্টের মেলবন্ধন।', 'রাহাত করিম', 'নভেম্বর ২০২৬', '/images/cat-mens.jpg', 2)
ON CONFLICT (id) DO NOTHING;

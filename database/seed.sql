-- =====================================================================
-- Metrix Lifestyle — Full PostgreSQL Seed Data (Synced with Frontend)
-- =====================================================================

-- 1. Store Settings (Singleton)
INSERT INTO store_settings (
  id, brand_name, tagline, announcement, phone, email, address, map_url,
  facebook_url, instagram_url, youtube_url, whatsapp_url, social_links,
  dhaka_delivery, outside_delivery, free_delivery_min, hero_overlay_opacity,
  logo_url, logo_white_url, favicon_url,
  nav_items, available_tags, size_chart,
  email_sender_name, email_sender_address, email_reply_to, email_templates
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
  '[
    {"id":"soc-fb","platform":"facebook","label":"Facebook","url":"https://www.facebook.com/metrixlifestyle","active":true},
    {"id":"soc-ig","platform":"instagram","label":"Instagram","url":"https://www.instagram.com/","active":true},
    {"id":"soc-yt","platform":"youtube","label":"YouTube","url":"https://www.youtube.com/","active":true},
    {"id":"soc-wa","platform":"whatsapp","label":"WhatsApp","url":"https://wa.me/8801796759637","active":true}
  ]'::jsonb,
  70, 130, 3000, 25,
  '/images/metrix-logo.png', '/images/metrix-logo-white.png', '/images/favicon.png',
  '[
    {"id":"nav-home","label":"হোম","labelEn":"Home","type":"home","target":"storefront","visible":true},
    {"id":"nav-shop","label":"কালেকশন","labelEn":"Collection","type":"shop","target":"all","visible":true},
    {"id":"nav-mens","label":"পুরুষদের","labelEn":"Men","type":"mega","target":"mens","visible":true},
    {"id":"nav-womens","label":"নারীদের","labelEn":"Women","type":"mega","target":"womens","visible":true},
    {"id":"nav-toolbox","label":"টুলবক্স","labelEn":"Toolbox","type":"mega","target":"toolbox","visible":true},
    {"id":"nav-lookbook","label":"লুকবুক","labelEn":"Lookbook","type":"section","target":"lookbook","visible":true},
    {"id":"nav-drops","label":"অফার ও ড্রপ","labelEn":"Offers & Drops","type":"section","target":"drops","visible":true}
  ]'::jsonb,
  '["বেস্টসেলার","নতুন ড্রপ","ট্রেন্ডিং","উইন্টার এডিট","সিগনেচার","লিমিটেড","জনপ্রিয়","এডিটরস পিক","উৎসব এডিট"]'::jsonb,
  '[
    {"size":"S","chest":"৩৮ ইঞ্চি","length":"২৭ ইঞ্চি","shoulder":"১৭ ইঞ্চি"},
    {"size":"M","chest":"৪০ ইঞ্চি","length":"২৮ ইঞ্চি","shoulder":"১৮ ইঞ্চি"},
    {"size":"L","chest":"৪২ ইঞ্চি","length":"২৯ ইঞ্চি","shoulder":"১৯ ইঞ্চি"},
    {"size":"XL","chest":"৪৪ ইঞ্চি","length":"৩০ ইঞ্চি","shoulder":"২০ ইঞ্চি"},
    {"size":"XXL","chest":"৪৬ ইঞ্চি","length":"৩১ ইঞ্চি","shoulder":"২১ ইঞ্চি"}
  ]'::jsonb,
  'Metrix Lifestyle',
  'metrixjerseys@gmail.com',
  'metrixjerseys@gmail.com',
  '{
    "pending":{"subject":"Order Received #{{order_id}} — {{sender_name}}","body":"আসসালামু আলাইকুম {{name}},\n\n{{sender_name}} থেকে অর্ডার করার জন্য ধন্যবাদ! আমরা আপনার অর্ডারটি (#{{order_id}}) গ্রহণ করেছি। শীঘ্রই আমাদের প্রতিনিধি আপনাকে কল করে কনফার্ম করবেন।\n\nপণ্যসমূহ:\n{{items}}\n\nমোট বিল: {{total}}\nঠিকানা: {{address}}, {{city}}\n\nসহায়তায়: {{phone}}"},
    "confirmed":{"subject":"Order CONFIRMED #{{order_id}} — {{sender_name}}","body":"আসসালামু আলাইকুম {{name}},\n\nসুখবর! আপনার অর্ডার (#{{order_id}}) সফলভাবে কনফার্ম করা হয়েছে এবং প্যাকিং চলছে।\n\nমোট বিল: {{total}}\nঠিকানা: {{address}}, {{city}}\n\nধন্যবাদ,\n{{sender_name}} টিম ({{phone}})"},
    "shipped":{"subject":"Your Order #{{order_id}} is Shipped! — {{sender_name}}","body":"আসসালামু আলাইকুম {{name}},\n\nআপনার অর্ডার (#{{order_id}}) কুরিয়ারে হ্যান্ডওভার করা হয়েছে এবং দ্রুত আপনার ঠিকানায় পৌঁছে যাবে।\n\nপ্রদেয় বিল: {{total}}\nঠিকানা: {{address}}, {{city}}\n\nযেকোনো প্রয়োজনে: {{phone}}"},
    "delivered":{"subject":"Order Delivered #{{order_id}} — Thank You from {{sender_name}}!","body":"আসসালামু আলাইকুম {{name}},\n\nআপনার অর্ডার (#{{order_id}}) সফলভাবে ডেলিভারি হয়েছে। {{sender_name}}-এর সাথে কেনাকাটা করার জন্য আন্তরিক ধন্যবাদ!\n\nপণ্য ভালো লাগলে আমাদের ফেসবুক পেজে একটি রিভিউ দিন।\nসহায়তায়: {{phone}}"},
    "cancelled":{"subject":"Update on Order #{{order_id}} — {{sender_name}}","body":"আসসালামু আলাইকুম {{name}},\n\nআপনার অর্ডার (#{{order_id}}) বাতিল করা হয়েছে। আপনি চাইলে যেকোনো সময় আবার অর্ডার করতে পারেন বা আমাদের সাথে যোগাযোগ করুন।\n\nহটলাইন: {{phone}}\nশুভেচ্ছান্তে, {{sender_name}}"}
  }'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- 2. Coupons
INSERT INTO coupons (code, percent, min_order, active) VALUES
  ('METRIX10', 10, 1000, TRUE),
  ('WINTER15', 15, 2500, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 3. Hero Slides
INSERT INTO hero_slides (id, eyebrow, eyebrow_en, title, title_en, highlight, highlight_en, image, cta_label, cta_label_en, cta_category, sort_order, active) VALUES
  ('hs-1', 'মেট্রিক্স লাইফস্টাইল · শীত-বসন্ত কালেকশন ’২৬', 'Metrix Lifestyle · Winter–Spring Collection ’26', 'প্রতিদিনের স্টাইল', 'Everyday Style,', 'আপনার পরিচয়ে', 'Your Identity', '/images/hero-banner.jpg', 'কালেকশন দেখুন', 'Explore Collection', 'all', 1, TRUE),
  ('hs-2', 'নতুন ড্রপ · ২৪০ জিএসএম হেভিওয়েট', 'New Drop · 240 GSM Heavyweight', 'হেরিটেজ লিনেন ও', 'Heritage Linen &', 'পাঞ্জাবি সিরিজ', 'Panjabi Series', '/images/lookbook-story.jpg', 'পাঞ্জাবি দেখুন', 'Shop Panjabi', 'panjabi', 2, TRUE),
  ('hs-3', 'লিমিটেড এডিট · ঢাকা এডিটোরিয়াল', 'Limited Edit · Dhaka Editorial', 'মিনিমাল কাটিংয়ে', 'Refined Cuts,', 'আধুনিক ফ্যাশন', 'Modern Fashion', '/images/cat-mens.jpg', 'শার্ট ও ওভারশার্ট', 'Shop Shirts', 'shirt', 3, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 4. Promo Popup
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

-- 5. Products (All 14 items synced with src/data/seed.ts)
INSERT INTO products (id, name, subtitle, category, price, compare_price, badge, fabric, fit, description, image, sizes, colors, stock, featured, hanging_rack, sold_count, rating) VALUES
  ('mx-p-101', 'পাইন গ্রিন গোল্ড-টিপ পোলো', 'প্রিমিয়াম কটন পিক নিট পোলো', 'polo', 1290, 1550, 'বেস্টসেলার', '১০০% কম্বেড কটন পিক (২২০ GSM)', 'রেগুলার টেইলর্ড ফিট', 'বাংলাদেশের আবহাওয়ার জন্য বিশেষভাবে তৈরি ব্রিদেবল কটন পিক পোলো। কলারে সূক্ষ্ম ওয়ার্ম গোল্ড টিপিং যা অফিস থেকে উইকেন্ড আড্ডা—সবখানেই দেয় পরিচ্ছন্ন লুক।', '/images/prod-polo.jpg', '["S","M","L","XL","XXL"]'::jsonb, '[{"name":"পাইন গ্রিন","hex":"#14332b"},{"name":"চারকোল ব্ল্যাক","hex":"#1f2421"},{"name":"ক্রিম অফ-হোয়াইট","hex":"#f0ece1"}]'::jsonb, 38, TRUE, TRUE, 142, 4.9),
  ('mx-p-102', 'মেট্রিক্স ড্রপ-শোল্ডার ওভারসাইজ টি', 'জিওমেট্রিক এমব্লেম হেভিওয়েট টি-শার্ট', 'tshirt', 890, 1100, 'নতুন ড্রপ', '১০০% ফ্রেঞ্চ টেরি কটন (২৪০ GSM)', 'ওভারসাইজ ড্রপ শোল্ডার', 'মোটা ও নরম ২৪০ জিএসএম কটন জার্সিতে তৈরি ওভারসাইজ টি-শার্ট।', '/images/prod-tee.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"চারকোল","hex":"#26282a"},{"name":"অলিভ","hex":"#3d4f3d"}]'::jsonb, 52, TRUE, TRUE, 198, 4.8),
  ('mx-p-103', 'আর্টিজান কটন-লিনেন পাঞ্জাবি', 'ম্যান্ডারিন কলার পাইন পাইপিং কুর্তা', 'panjabi', 2150, 2590, 'সিগনেচার', 'ব্লেন্ডেড সুতি ও ইউরোপীয় লিনেন', 'সেমি-ফিট কনটেম্পোরারি', 'ক্রিম অফ-হোয়াইট লিনেন বডিতে গভীর পাইন-গ্রিন পাইপিংয়ের পরিমিত কারুকাজ।', '/images/prod-panjabi.jpg', '["S","M","L","XL","XXL"]'::jsonb, '[{"name":"অফ-হোয়াইট","hex":"#f4f1ea"},{"name":"পাইন গ্রিন","hex":"#14332b"}]'::jsonb, 19, TRUE, TRUE, 94, 5.0),
  ('mx-p-104', 'অ্যাম্বার মাস্টার্ড ফ্লিস হুডি', 'উইন্টার এসেনশিয়াল পুলওভার হুডি', 'hoodie', 1850, 2250, 'উইন্টার এডিট', 'ব্রাশড কটন ফ্লিস (৩৪০ GSM)', 'রিল্যাক্সড বক্সি ফিট', 'শীতের সকাল ও রাতের ভ্রমণের জন্য ভারী ৩৪০ জিএসএম ফ্লিস হুডি।', '/images/prod-hoodie.jpg', '["M","L","XL","XXL"]'::jsonb, '[{"name":"মাস্টার্ড গোল্ড","hex":"#d89f3c"},{"name":"ফরেস্ট ডার্ক","hex":"#102420"},{"name":"ক্রিমসন","hex":"#9e2e2e"}]'::jsonb, 7, TRUE, TRUE, 76, 4.9),
  ('mx-p-105', 'ক্রিমসন কিউবান কলার লিনেন শার্ট', 'সামার ক্যাম্প কলার রিল্যাক্সড শার্ট', 'shirt', 1490, 1790, 'ট্রেন্ডিং', '১০০% ওয়াশড ব্রেথেবল লিনেন', 'রিল্যাক্সড রিসোর্ট ফিট', 'সমুদ্র সৈকত বা শহরের ক্যাজুয়াল বিকেলের জন্য দারুণ মানানসই কিউবান কলার শার্ট।', '/images/prod-shirt.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"ব্রিক ক্রিমসন","hex":"#8f2d2d"},{"name":"সেজ গ্রিন","hex":"#4f685f"}]'::jsonb, 26, TRUE, TRUE, 112, 4.7),
  ('mx-p-106', 'ইন্ডিগো রিল্যাক্সড ফিট ডেনিম', 'স্ট্রেচ টেইলর্ড এভরিডে জিন্স', 'denim', 1990, 2400, 'জনপ্রিয়', '১২ আউন্স কটন-ইলাস্টেন ডেনিম', 'রিল্যাক্সড টেপার্ড ফিট', 'সারা দিন পরে থাকার উপযোগী আরামদায়ক স্ট্রেচ ডেনিম।', '/images/prod-denim.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"স্লেট ইন্ডিগো","hex":"#34475a"}]'::jsonb, 31, FALSE, TRUE, 89, 4.8),
  ('mx-p-107', 'এমেরাল্ড কটন-লিনেন কো-অর্ড সেট', 'ওমেনস মিনিমাল টিউনিক ও প্যান্ট', 'women', 2650, 3150, 'লিমিটেড', 'সফট স্লাব কটন ও লিনেন', 'রিল্যাক্সড ফ্লুইড ফিট', 'প্রকৃতির গভীর এমেরাল্ড এবং ক্রিম রঙের সমন্বয়ে তৈরি কনটেম্পোরারি কো-অর্ড।', '/images/cat-womens.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"এমেরাল্ড গ্রিন","hex":"#1e5043"},{"name":"স্যান্ড ক্রিম","hex":"#e8e0cf"}]'::jsonb, 14, TRUE, TRUE, 64, 4.9),
  ('mx-p-108', 'হেরিটেজ অলিভ লিনেন ওভারশার্ট', 'লেয়ারিং জ্যাকেট ওভারশার্ট', 'shirt', 1750, 2050, 'এডিটরস পিক', 'হেভি টেক্সচার্ড কটন লিনেন', 'বক্সি লেয়ারিং ফিট', 'টি-শার্টের উপর লেয়ারিং করার জন্য আদর্শ টেক্সচার্ড ওভারশার্ট।', '/images/cat-mens.jpg', '["M","L","XL","XXL"]'::jsonb, '[{"name":"ফরেস্ট অলিভ","hex":"#2e4235"}]'::jsonb, 5, FALSE, TRUE, 53, 4.8),
  ('mx-p-109', 'চারকোল মিনিমাল পোলো', 'ক্লাসিক সফট কটন নিট পোলো', 'polo', 1190, 1450, 'জনপ্রিয়', '১০০% কম্বেড কটন পিক (২২০ GSM)', 'রেগুলার ফিট', 'প্রতিদিনের অফিস বা ক্যাজুয়াল লুকের জন্য আরামদায়ক ও টেকসই চারকোল নিট পোলো।', '/images/prod-polo.jpg', '["S","M","L","XL","XXL"]'::jsonb, '[{"name":"চারকোল","hex":"#26282a"},{"name":"পাইন গ্রিন","hex":"#14332b"}]'::jsonb, 28, FALSE, TRUE, 81, 4.8),
  ('mx-p-110', 'স্ট্রিট জিওমেট্রিক ওভারসাইজ টি', 'লিমিটেড গ্রাফিক ড্রপ-শোল্ডার টি', 'tshirt', 950, 1200, 'নতুন ড্রপ', 'ফ্রেঞ্চ টেরি কটন (২৪০ GSM)', 'ওভারসাইজ ফিট', 'তরুণদের পছন্দের বক্সি ড্রপ-শোল্ডার কাট ও প্রিমিয়াম হাই-ডেনসিটি প্রিন্ট।', '/images/prod-tee.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"ব্ল্যাক","hex":"#1a1c1a"}]'::jsonb, 34, FALSE, TRUE, 67, 4.9),
  ('mx-p-111', 'রয়্যাল ক্রিম উৎসব পাঞ্জাবি', 'হালকা এম্ব্রয়ডারি লিনেন পাঞ্জাবি', 'panjabi', 2390, 2850, 'উৎসব এডিট', 'প্রিমিয়াম কটন-লিনেন ব্লেন্ড', 'সেমি-ফিট', 'পরিচ্ছন্ন ম্যান্ডারিন কলার ও নিখুঁত সেলাইয়ে তৈরি উৎসবের বিশেষ পাঞ্জাবি।', '/images/prod-panjabi.jpg', '["M","L","XL","XXL"]'::jsonb, '[{"name":"ক্রিম","hex":"#f2ece1"}]'::jsonb, 16, FALSE, TRUE, 45, 4.9),
  ('mx-p-112', 'গোল্ডেন ফ্লিস উইন্টার হুডি', 'সফট ব্রাশড থার্মাল হুডি', 'hoodie', 1950, 2350, 'লিমিটেড', 'ব্রাশড ফ্লিস (৩৪০ GSM)', 'রিল্যাক্সড ফিট', 'হিমেল সকাল ও ভ্রমণের জন্য আরামদায়ক ও উষ্ণ হেভিওয়েট পুলওভার হুডি।', '/images/prod-hoodie.jpg', '["M","L","XL","XXL"]'::jsonb, '[{"name":"অ্যাম্বার গোল্ড","hex":"#d89f3c"}]'::jsonb, 12, FALSE, TRUE, 58, 4.9),
  ('mx-p-113', 'বার্গান্ডি রিসোর্ট লিনেন শার্ট', 'হাফ স্লিভ কিউবান কলার শার্ট', 'shirt', 1550, 1850, 'ট্রেন্ডিং', '১০০% ওয়াশড লিনেন', 'রিল্যাক্সড ফিট', 'গরমে আরাম ও স্টাইল—দুইয়ের জন্যই সেরা কিউবান কলার লিনেন শার্ট।', '/images/prod-shirt.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"বার্গান্ডি","hex":"#7a2525"}]'::jsonb, 22, FALSE, TRUE, 74, 4.8),
  ('mx-p-114', 'টেপার্ড স্ট্রেচ ডেনিম প্যান্ট', 'সারা দিনের আরামদায়ক জিন্স', 'denim', 2090, 2490, 'বেস্টসেলার', '১২ আউন্স স্ট্রেচ ডেনিম', 'রিল্যাক্সড টেপার্ড', 'নরম স্ট্রেচ কাপড় ও টেকসই সেলাইয়ে তৈরি দৈনন্দিন ব্যবহারের ডেনিম।', '/images/prod-denim.jpg', '["S","M","L","XL"]'::jsonb, '[{"name":"স্লেট ব্লু","hex":"#34475a"}]'::jsonb, 29, FALSE, TRUE, 63, 4.8)
ON CONFLICT (id) DO NOTHING;

-- 6. Drops & Events
INSERT INTO drops (id, day, month, title, tag, category, description, image) VALUES
  ('dr-1', '২৩', 'ডিসেম্বর', 'উইন্টার ফ্লিস হুডি রিস্টক', 'নতুন ড্রপ', 'collection', 'সবচেয়ে জনপ্রিয় মাস্টার্ড ও পাইন-গ্রিন হুডির সীমিত সংস্করণ আসছে।', '/images/prod-hoodie.jpg'),
  ('dr-2', '৩০', 'ডিসেম্বর', 'ইয়ার-এন্ড ক্লিয়ারেন্স সেল ২৫%', 'বিশেষ অফার', 'offer', 'বছরের শেষ বিশেষ অফারে নির্বাচিত পোলো ও শার্টে সর্বোচ্চ ২৫% ছাড়।', '/images/prod-polo.jpg'),
  ('dr-3', '০৫', 'জানুয়ারি', 'ধানমন্ডি পপ-আপ এক্সপেরিয়েন্স', 'পপ-আপ ইভেন্ট', 'popup', 'সরাসরি আমাদের ফেব্রিক পরখ করুন ও এক্সক্লুসিভ গিফট ভাউচার জিতুন।', '/images/cat-mens.jpg'),
  ('dr-4', '১৪', 'জানুয়ারি', 'বসন্ত ও লিনেন ক্যাপসুল ড্রপ', 'ক্যাপসুল ড্রপ', 'collection', 'আরামদায়ক কটন-লিনেনে তৈরি নতুন পাঞ্জাবি ও কো-অর্ড কালেকশন।', '/images/prod-panjabi.jpg'),
  ('dr-5', '২১', 'জানুয়ারি', 'একুশে স্পেশাল মিনিমাল এডিশন', 'লিমিটেড', 'collection', 'সাদা-কালো ও ক্রিমসন ডিটেইলিংয়ে বাংলা টাইপোগ্রাফি টি-শার্ট।', '/images/prod-tee.jpg'),
  ('dr-6', '২৮', 'জানুয়ারি', 'মেম্বার এক্সক্লুসিভ ফ্রি ডেলিভারি', 'অফার', 'offer', 'সারা বাংলাদেশে ২টি বা তার বেশি অর্ডারে সম্পূর্ণ ফ্রি ডেলিভারি।', '/images/cat-womens.jpg')
ON CONFLICT (id) DO NOTHING;

-- 7. Style Guides ("কেনার আগে জানুন" — All 7 topics)
INSERT INTO style_guides (id, title, tag, read_time, image, content, sort_order) VALUES
  ('sg-1', 'অফিস থেকে আড্ডা: স্মার্ট ক্যাজুয়াল লেয়ারিংয়ের সম্পূর্ণ গাইড', 'স্টাইল গাইড', '৫ মিনিট পড়া', '/images/cat-mens.jpg', 'ভেতরে সলিড ক্রিম/সাদা কটন টি-শার্টের ওপর পাইন-গ্রিন বা অলিভ লিনেন ওভারশার্ট পরলে অফিস ও আড্ডা—সবখানেই মানানসই।', 1),
  ('sg-2', 'জিএসএম (GSM) কী? কোন ঋতুতে কোন কাপড় বেছে নেবেন', 'ফ্যাব্রিক', '৪ মিনিট পড়া', '/images/prod-tee.jpg', '১৬০–১৮০ GSM গরমের জন্য, ২২০ GSM পোলো, ২৪০ GSM ওভারসাইজ টি-শার্ট এবং ৩৪০ GSM শীতের হুডির জন্য সেরা।', 2),
  ('sg-3', 'কটন-লিনেন পাঞ্জাবির রঙ ও আকার দীর্ঘদিন নতুনের মতো রাখার টিপস', 'কেয়ার গাইড', '৪ মিনিট পড়া', '/images/prod-panjabi.jpg', 'ঠান্ডা পানিতে উল্টো করে হালকা ডিটারজেন্টে ধুয়ে ছায়ায় শুকিয়ে নিন এবং কম তাপে ইস্ত্রি করুন।', 3),
  ('sg-4', 'পোলো শার্টের নিখুঁত ফিট চেনার ৫টি সহজ উপায়', 'ফিট গাইড', '৩ মিনিট পড়া', '/images/prod-polo.jpg', 'কাঁধের সেলাই কাঁধের প্রান্তে, হাতা বাইসেপের মাঝামাঝি ও দৈর্ঘ্য বেল্ট লাইনের নিচে থাকলে পোলো শার্টের ফিট নিখুঁত হয়।', 4),
  ('sg-5', 'ডেনিম ও চিনোসের সাথে সঠিক রঙের শার্ট মেলানোর সম্পূর্ণ গাইড', 'কালার ম্যাচ', '৪ মিনিট পড়া', '/images/prod-denim.jpg', 'ডার্ক ইন্ডিগো ডেনিমের সাথে ক্রিম, পাইন গ্রিন, অ্যাম্বার মাস্টার্ড ও ব্রিক ক্রিমসন সবচেয়ে বেশি মানিয়ে যায়।', 5),
  ('sg-6', 'ওভারসাইজ টি-শার্ট পরার আধুনিক স্ট্রিটওয়্যার আইডিয়া', 'ট্রেন্ড', '৩ মিনিট পড়া', '/images/prod-shirt.jpg', 'রিল্যাক্সড টেপার্ড ডেনিম বা কার্গো ট্রাউজারের সাথে ২৪০ GSM ড্রপ-শোল্ডার টি-শার্ট সবচেয়ে ভালো অনুপাত দেয়।', 6),
  ('sg-7', 'অনলাইনে পোশাক অর্ডারের আগে সঠিক সাইজ মাপার সহজ পদ্ধতি', 'সাইজ গাইড', '৩ মিনিট পড়া', '/images/prod-hoodie.jpg', 'পছন্দের টি-শার্ট সমান জায়গায় রেখে চেস্ট ও দৈর্ঘ্য মেপে নিন এবং আমাদের সাইজ চার্টের সাথে মিলিয়ে অর্ডার করুন।', 7)
ON CONFLICT (id) DO NOTHING;

-- 8. Lookbook Stories ("একটা স্টাইল কাহিনী" — All 4 stories)
INSERT INTO lookbook_stories (id, title, subtitle, author, date_label, image, sort_order) VALUES
  ('lb-1', 'সিলেটের কুয়াশা ও লিনেনের ছোঁয়া', 'শীতের ভোরে সবুজ চা বাগান আর হালকা কুয়াশার মাঝে আমাদের হেরিটেজ পাঞ্জাবি ও ওভারশার্ট কালেকশনের গল্প।', 'মেট্রিক্স এডিটোরিয়াল', 'ডিসেম্বর ২০২৬', '/images/lookbook-story.jpg', 1),
  ('lb-2', 'পুরান ঢাকার টেরাকোটা ও আধুনিক মিনিমালিজম', 'ইতিহাসের রঙের সাথে গভীর পাইন-গ্রিন লিনেন ওভারশার্টের মেলবন্ধন।', 'রাহাত করিম', 'নভেম্বর ২০২৬', '/images/cat-mens.jpg', 2),
  ('lb-3', 'বোটানিক্যাল কোর্টইয়ার্ডে এমেরাল্ড এডিট', 'প্রকৃতির স্নিগ্ধ রঙ থেকে অনুপ্রাণিত নারীদের প্রতিদিনের আরামদায়ক কো-অর্ড সেট।', 'ফারজানা তাসনিম', 'নভেম্বর ২০২৬', '/images/cat-womens.jpg', 3),
  ('lb-4', 'সোনালী মাঠে স্টাইলিশ যাত্রা', 'দেশের প্রতিটি প্রান্তের জন্য তৈরি টেকসই, শ্বাস-প্রশ্বাসযোগ্য এবং আধুনিক পোশাক।', 'মেট্রিক্স স্টুডিও', 'অক্টোবর ২০২৬', '/images/hero-banner.jpg', 4)
ON CONFLICT (id) DO NOTHING;

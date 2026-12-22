import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Users,
  Zap,
} from 'lucide-react';
import { Order, Product, ProductSize, StoreSettings, User } from '../types';
import { formatTaka, getCategoryLabel, toBnNumber } from '../utils/format';
import { Lang } from '../utils/i18n';

interface ProductOrderPageProps {
  product: Product;
  allProducts: Product[];
  settings: StoreSettings;
  currentUser: User | null;
  lang: Lang;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: ProductSize,
    color: string,
    qty: number,
    selectedImage?: string
  ) => void;
  onPlaceDirectOrder: (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>) => Order;
  onOpenSizeGuide: () => void;
  onOpenTrackOrder: () => void;
}

export const ProductOrderPage: React.FC<ProductOrderPageProps> = ({
  product,
  allProducts,
  settings,
  currentUser,
  lang,
  onBack,
  onSelectProduct,
  onAddToCart,
  onPlaceDirectOrder,
  onOpenSizeGuide,
  onOpenTrackOrder,
}) => {
  const isEn = lang === 'en';
  const [selectedSize, setSelectedSize] = useState<ProductSize>(
    product.sizes.includes('L') ? 'L' : product.sizes[0] || 'M'
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors[0]?.name || 'স্ট্যান্ডার্ড'
  );
  const [activeImage, setActiveImage] = useState<string>(
    product.colors[0]?.image || product.image
  );
  const [qty, setQty] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Single-page Direct Order form state
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [city, setCity] = useState(currentUser?.city || 'ঢাকা');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [deliveryZone, setDeliveryZone] = useState<'dhaka' | 'outside'>(
    currentUser?.city && !currentUser.city.includes('ঢাকা') ? 'outside' : 'dhaka'
  );
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [trxId, setTrxId] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Reset state whenever switching to another product
  useEffect(() => {
    setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[0] || 'M');
    const first = product.colors[0];
    setSelectedColor(first?.name || 'স্ট্যান্ডার্ড');
    setActiveImage(first?.image || product.image);
    setQty(1);
    setZoomActive(false);
    setPlacedOrder(null);
    setCouponError('');
    setAppliedCoupon(null);
  }, [product.id]);

  // Subtle deterministic social proof viewer count (12–28)
  const viewerCount = useMemo(() => {
    const seed = product.id.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    return 12 + (seed % 17);
  }, [product.id]);

  // Gallery items (main + per-color images)
  const galleryItems: { url: string; colorName?: string }[] = [];
  const seen = new Set<string>();
  const addImg = (url: string | undefined, colorName?: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    galleryItems.push({ url, colorName });
  };
  addImg(product.image);
  product.colors.forEach((c) => addImg(c.image, c.name));
  const displayImage = activeImage || product.image;

  // Pricing & Conversion math
  const subtotal = product.price * qty;
  const deliveryCharge =
    deliveryZone === 'dhaka' ? settings.dhakaDelivery : settings.outsideDelivery;
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.percent) / 100) : 0;
  const total = Math.max(0, subtotal + deliveryCharge - discount);

  const discountPct = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;
  const unitSavings = product.comparePrice ? Math.max(0, product.comparePrice - product.price) : 0;

  // Smart Suggested Products (same category first, then bestsellers)
  const suggestedProducts = useMemo(() => {
    const others = allProducts.filter((p) => p.id !== product.id && p.stock > 0);
    const sameCat = others.filter((p) => p.category === product.category);
    const rest = others
      .filter((p) => p.category !== product.category)
      .sort((a, b) => b.soldCount - a.soldCount);
    return [...sameCat, ...rest].slice(0, 8);
  }, [allProducts, product.id, product.category]);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    const found = settings.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      setCouponError(isEn ? 'Invalid coupon code (try METRIX10)' : 'সঠিক কুপন কোড দিন (যেমন: METRIX10)');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(
        isEn
          ? `Minimum order ${formatTaka(found.minOrder, 'en')} required`
          : `ন্যূনতম ${formatTaka(found.minOrder, 'bn')} অর্ডারে প্রযোজ্য`
      );
      return;
    }
    setAppliedCoupon({ code: found.code, percent: found.percent });
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;
    const order = onPlaceDirectOrder({
      userId: currentUser?.id,
      customerName: customerName.trim(),
      email: email.trim() || undefined,
      phone: phone.trim(),
      city: city.trim() || (deliveryZone === 'dhaka' ? 'ঢাকা' : 'বাংলাদেশ'),
      address: address.trim(),
      deliveryZone,
      paymentMethod,
      trxId: paymentMethod !== 'cod' ? trxId.trim() : undefined,
      items: [
        {
          productId: product.id,
          name: product.name,
          image: displayImage,
          price: product.price,
          size: selectedSize,
          color: selectedColor,
          qty,
        },
      ],
      subtotal,
      deliveryCharge,
      discount,
      total,
    });
    setPlacedOrder(order);
    document.getElementById('order-confirmation-box')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12 pb-24 md:pb-14">
      {/* Breadcrumb Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-forest-800 hover:text-crimson-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {isEn ? 'Back to Shopping' : 'শপে ফিরে যান'}
        </button>
        <span className="text-xs text-forest-600/80 hidden sm:inline">
          {isEn ? 'Home' : 'হোম'} / {getCategoryLabel(product.category, lang)} / {product.name}
        </span>
      </div>

      {/* Main Single-Page Product + Direct Order Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
        {/* ================= LEFT: Gallery + Trust Pillars ================= */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-[108px]">
          <div
            className="relative w-full aspect-[4/5] max-h-[560px] overflow-hidden rounded-[26px] bg-white border border-canvas-200 shadow-card cursor-zoom-in"
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
            }}
          >
            {product.badge && (
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-forest-900 text-gold-300 text-xs font-bold shadow">
                {product.badge}
              </span>
            )}
            {discountPct > 0 && (
              <span className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-crimson-500 text-white text-xs font-bold shadow">
                -{isEn ? discountPct : toBnNumber(discountPct)}%
              </span>
            )}
            <img
              src={displayImage}
              alt={product.name}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomActive ? 'scale(1.85)' : 'scale(1)',
              }}
              className="w-full h-full object-cover transition-transform duration-200 ease-out"
            />
          </div>

          {/* Thumbnail Strip (Main + Color Variant Images) */}
          {galleryItems.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {galleryItems.map((g) => (
                <button
                  key={g.url}
                  type="button"
                  onClick={() => {
                    setActiveImage(g.url);
                    if (g.colorName) setSelectedColor(g.colorName);
                  }}
                  className={`h-20 w-16 rounded-xl overflow-hidden border-2 shrink-0 bg-white transition-all ${
                    displayImage === g.url
                      ? 'border-forest-900 shadow-md'
                      : 'border-canvas-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={g.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Trust Signals Row */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="bg-white rounded-2xl border border-canvas-200 p-3 text-center">
              <Truck className="h-5 w-5 text-gold-600 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-forest-900">
                {isEn ? 'Cash on Delivery' : 'ক্যাশ অন ডেলিভারি'}
              </p>
              <p className="text-[10px] text-forest-600">
                {isEn ? 'All over BD' : 'সারা বাংলাদেশে'}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-canvas-200 p-3 text-center">
              <RotateCcw className="h-5 w-5 text-crimson-500 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-forest-900">
                {isEn ? '7-Day Exchange' : '৭ দিনে এক্সচেঞ্জ'}
              </p>
              <p className="text-[10px] text-forest-600">
                {isEn ? 'Easy size swap' : 'সহজ সাইজ পরিবর্তন'}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-canvas-200 p-3 text-center">
              <ShieldCheck className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-[11px] font-bold text-forest-900">
                {isEn ? 'Quality Checked' : '১০০% মান নিশ্চিত'}
              </p>
              <p className="text-[10px] text-forest-600">
                {isEn ? 'Premium fabric' : 'প্রিমিয়াম ফ্যাব্রিক'}
              </p>
            </div>
          </div>
        </div>

        {/* ================= RIGHT: Details + Marketing Signals + 1-Page Order Form ================= */}
        <div className="lg:col-span-6 space-y-5">
          {/* Product Header & Social Proof */}
          <div className="bg-white rounded-[26px] border border-canvas-200 shadow-card p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-canvas-100 text-forest-800 font-bold">
                {getCategoryLabel(product.category, lang)}
              </span>
              <span className="inline-flex items-center gap-1 text-gold-600 font-bold">
                <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                {isEn ? product.rating : toBnNumber(product.rating)}
              </span>
              <span className="text-forest-600">
                · {isEn ? `${product.soldCount}+ sold` : `${toBnNumber(product.soldCount)}+ জন কিনেছেন`}
              </span>
              <span className="ml-auto inline-flex items-center gap-1 text-crimson-600 font-bold">
                <Users className="h-3.5 w-3.5" />
                {isEn ? `${viewerCount} viewing` : `${toBnNumber(viewerCount)} জন দেখছেন`}
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-forest-900 leading-snug">
                {product.name}
              </h1>
              <p className="text-sm text-forest-600 mt-1">{product.subtitle}</p>
            </div>

            {/* Price Block */}
            <div className="flex items-center flex-wrap gap-3 p-4 rounded-2xl bg-canvas-100 border border-canvas-200">
              <span className="font-display text-3xl sm:text-4xl font-bold text-crimson-600 leading-none">
                {formatTaka(product.price, lang)}
              </span>
              {product.comparePrice && (
                <span className="text-lg text-forest-600/50 line-through">
                  {formatTaka(product.comparePrice, lang)}
                </span>
              )}
              {unitSavings > 0 && (
                <span className="ml-auto px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                  {isEn
                    ? `Save ${formatTaka(unitSavings, 'en')}`
                    : `${formatTaka(unitSavings, 'bn')} সেভ করুন`}
                </span>
              )}
            </div>

            {/* Low-Stock Urgency Alert */}
            {product.stock > 0 && product.stock <= 12 && (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-crimson-500/10 border border-crimson-500/25 text-crimson-600 text-xs font-bold">
                <Flame className="h-4 w-4 shrink-0" />
                <span>
                  {isEn
                    ? `Hurry! Only ${product.stock} pieces left in stock.`
                    : `দ্রুত অর্ডার করুন! স্টকে মাত্র ${toBnNumber(product.stock)}টি বাকি আছে।`}
                </span>
              </div>
            )}

            <p className="text-sm text-forest-700 leading-relaxed">{product.description}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-forest-700 pt-1 border-t border-canvas-100">
              <span>
                <strong className="text-forest-900">{isEn ? 'Fabric:' : 'ফ্যাব্রিক:'}</strong>{' '}
                {product.fabric}
              </span>
              <span>
                <strong className="text-forest-900">{isEn ? 'Fit:' : 'ফিট:'}</strong> {product.fit}
              </span>
            </div>

            {/* Color Picker */}
            <div>
              <p className="text-xs font-bold text-forest-900 mb-2">
                {isEn ? 'Color:' : 'রঙ:'}{' '}
                <span className="text-crimson-600">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        setActiveImage(c.image || product.image);
                      }}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-bold transition-all ${
                        active
                          ? 'bg-forest-900 border-forest-900 text-white shadow-sm'
                          : 'bg-white border-canvas-300 text-forest-800 hover:border-forest-700'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Picker + Qty */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-8">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-forest-900">
                    {isEn ? 'Select Size' : 'সাইজ নির্বাচন করুন'}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/25 hover:bg-forest-900 border border-gold-500/60 text-forest-950 hover:text-gold-300 text-xs font-display font-bold transition-colors shadow-sm"
                  >
                    <Ruler className="h-3.5 w-3.5" /> {isEn ? 'Size Guide' : 'সাইজ গাইড'}
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`h-10 min-w-[46px] px-3 rounded-xl font-bold text-sm border transition-all ${
                        selectedSize === sz
                          ? 'bg-forest-900 border-forest-900 text-gold-300 shadow-sm'
                          : 'bg-canvas-50 border-canvas-300 text-forest-900 hover:border-forest-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-4">
                <p className="text-xs font-bold text-forest-900 mb-2">
                  {isEn ? 'Quantity' : 'পরিমাণ'}
                </p>
                <div className="inline-flex items-center border border-canvas-300 rounded-full bg-canvas-50 h-10 px-1 w-full justify-between">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="h-8 w-8 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-display font-bold text-base">
                    {isEn ? qty : toBnNumber(qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="h-8 w-8 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Secondary Add to Bag Button */}
            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => onAddToCart(product, selectedSize, selectedColor, qty, displayImage)}
              className="w-full h-11 rounded-full border-2 border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-gold-300 disabled:opacity-40 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.stock === 0
                ? isEn
                  ? 'Sold Out'
                  : 'স্টক শেষ'
                : isEn
                ? 'Add to Shopping Bag'
                : 'ব্যাগে যোগ করুন (একাধিক অর্ডারের জন্য)'}
            </button>
          </div>

          {/* ================= 1-PAGE DIRECT ORDER FORM ================= */}
          <div
            id="direct-order-section"
            className="bg-white rounded-[26px] border-2 border-forest-900/15 shadow-card p-5 sm:p-7"
          >
            {placedOrder ? (
              <div id="order-confirmation-box" className="text-center py-6 space-y-4">
                <div className="h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-forest-900">
                  {isEn ? `Thank you, ${placedOrder.customerName}!` : `ধন্যবাদ, ${placedOrder.customerName}!`}
                </h3>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Your order has been placed successfully! Our team will call shortly to confirm.'
                    : 'আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে! আমাদের প্রতিনিধি শীঘ্রই কল করে কনফার্ম করবেন।'}
                </p>
                <div className="bg-canvas-100 rounded-2xl p-4 text-sm text-left space-y-1.5 border border-canvas-200 max-w-sm mx-auto">
                  <div className="flex justify-between">
                    <span className="text-forest-600">{isEn ? 'Order ID' : 'অর্ডার আইডি'}</span>
                    <strong className="text-crimson-600">#{placedOrder.id}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-forest-600">{isEn ? 'Total Bill' : 'সর্বমোট বিল'}</span>
                    <strong className="text-forest-900">
                      {formatTaka(placedOrder.total, lang)}
                    </strong>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                  <button
                    onClick={onOpenTrackOrder}
                    className="px-6 py-2.5 rounded-full bg-forest-900 text-gold-300 font-display font-bold text-sm"
                  >
                    {isEn ? 'Track Order' : 'অর্ডার ট্র্যাক করুন'}
                  </button>
                  <button
                    onClick={() => setPlacedOrder(null)}
                    className="px-5 py-2.5 rounded-full border border-canvas-300 text-forest-800 font-display font-bold text-sm"
                  >
                    {isEn ? 'Order Another' : 'আরেকটি অর্ডার করুন'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-canvas-200">
                  <span className="h-9 w-9 rounded-xl bg-crimson-500 text-white flex items-center justify-center shrink-0">
                    <Zap className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold text-forest-900 leading-tight">
                      {isEn ? 'Direct Quick Order' : 'সরাসরি অর্ডার ফর্ম'}
                    </h2>
                    <p className="text-xs text-forest-600">
                      {isEn ? 'Complete your order right here in 30 seconds' : 'মাত্র ৩০ সেকেন্ডে এই পেজেই অর্ডার সম্পন্ন করুন'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Full Name *' : 'আপনার নাম *'}
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isEn ? 'Enter your name' : 'সম্পূর্ণ নাম লিখুন'}
                      className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Mobile Number *' : 'মোবাইল নম্বর *'}
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Email (for confirmation)' : 'ইমেইল (কনফার্মেশন মেইলের জন্য)'}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@email.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'City / District' : 'জেলা / শহর'}
                    </label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={isEn ? 'Dhaka, Chattogram...' : 'ঢাকা, চট্টগ্রাম...'}
                      className="w-full h-11 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                  </div>
                </div>

                {/* Delivery Zone Pills */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryZone('dhaka');
                      setCity('ঢাকা');
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                      deliveryZone === 'dhaka'
                        ? 'bg-forest-900 border-forest-900 text-gold-300'
                        : 'border-canvas-300 text-forest-800 hover:border-forest-700'
                    }`}
                  >
                    {isEn
                      ? `Inside Dhaka (${formatTaka(settings.dhakaDelivery, 'en')})`
                      : `ঢাকার ভিতরে (${formatTaka(settings.dhakaDelivery, 'bn')})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryZone('outside')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                      deliveryZone === 'outside'
                        ? 'bg-forest-900 border-forest-900 text-gold-300'
                        : 'border-canvas-300 text-forest-800 hover:border-forest-700'
                    }`}
                  >
                    {isEn
                      ? `Outside Dhaka (${formatTaka(settings.outsideDelivery, 'en')})`
                      : `ঢাকার বাইরে (${formatTaka(settings.outsideDelivery, 'bn')})`}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Full Delivery Address *' : 'সম্পূর্ণ ডেলিভারি ঠিকানা *'}
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={isEn ? 'House, road, area...' : 'বাসা নং, রোড, এলাকা...'}
                    className="w-full p-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>

                {/* Payment Method */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod', label: isEn ? 'Cash on Delivery' : 'ক্যাশ অন ডেলিভারি' },
                    { id: 'bkash', label: 'bKash' },
                    { id: 'nagad', label: 'Nagad' },
                  ].map((pm) => (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id as any)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                        paymentMethod === pm.id
                          ? 'border-crimson-500 bg-crimson-500/10 text-crimson-600'
                          : 'border-canvas-300 text-forest-800'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>

                {paymentMethod !== 'cod' && (
                  <input
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder={isEn ? 'Transaction ID (optional)' : 'ট্রানজেকশন আইডি (ঐচ্ছিক)'}
                    className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                )}

                {/* Promo Code */}
                <div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="h-3.5 w-3.5 text-gold-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={isEn ? 'Promo code (e.g. METRIX10)' : 'কুপন কোড (METRIX10)'}
                        className="w-full h-10 pl-8 pr-3 rounded-xl border border-canvas-300 text-xs uppercase focus:outline-none focus:border-forest-900"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 h-10 rounded-xl bg-forest-900 text-gold-300 font-display font-bold text-xs"
                    >
                      {isEn ? 'Apply' : 'প্রয়োগ'}
                    </button>
                  </div>
                  {couponError && <p className="text-xs text-crimson-600 mt-1">{couponError}</p>}
                  {appliedCoupon && (
                    <p className="text-xs text-emerald-700 font-bold mt-1 inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" />
                      {appliedCoupon.code} ({appliedCoupon.percent}% ছাড়) যুক্ত হয়েছে!
                    </p>
                  )}
                </div>

                {/* Live Summary */}
                <div className="bg-canvas-100 rounded-2xl p-4 space-y-1.5 text-sm border border-canvas-200">
                  <div className="flex justify-between text-forest-700">
                    <span>
                      {isEn
                        ? `Subtotal (${qty} × ${formatTaka(product.price, 'en')})`
                        : `সাবটোটাল (${toBnNumber(qty)} × ${formatTaka(product.price, 'bn')})`}
                    </span>
                    <span>{formatTaka(subtotal, lang)}</span>
                  </div>
                  <div className="flex justify-between text-forest-700">
                    <span>{isEn ? 'Delivery Charge' : 'ডেলিভারি চার্জ'}</span>
                    <span>
                      {deliveryCharge === 0
                        ? isEn
                          ? 'FREE'
                          : 'ফ্রি'
                        : formatTaka(deliveryCharge, lang)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>{isEn ? 'Discount' : 'ডিসকাউন্ট'}</span>
                      <span>-{formatTaka(discount, lang)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-display font-bold text-xl text-forest-950 pt-2 border-t border-canvas-200">
                    <span>{isEn ? 'Total Payable' : 'সর্বমোট বিল'}</span>
                    <span className="text-crimson-600">{formatTaka(total, lang)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={product.stock === 0}
                  className="w-full h-13 py-3.5 rounded-full bg-crimson-500 hover:bg-crimson-600 disabled:bg-canvas-300 text-white font-display font-bold text-base shadow-lg transition-all active:scale-[0.98]"
                >
                  {product.stock === 0
                    ? isEn
                      ? 'Out of Stock'
                      : 'স্টক শেষ'
                    : isEn
                    ? `Confirm Order · ${formatTaka(total, 'en')}`
                    : `অর্ডার কনফার্ম করুন · ${formatTaka(total, 'bn')}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ================= SUGGESTED PRODUCTS (Upsell / Cross-Sell Row) ================= */}
      {suggestedProducts.length > 0 && (
        <section className="pt-6 border-t border-canvas-200 space-y-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
                <span className="h-[1px] w-5 bg-forest-600/40" />
                {isEn ? 'Recommended For You' : 'একসাথে নিতে পারেন'}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-forest-900">
                {isEn ? 'Suggested ' : 'আপনার জন্য '}
                <span className="text-crimson-500">{isEn ? 'Products' : 'পছন্দের পণ্য'}</span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {suggestedProducts.map((sp) => (
              <div
                key={sp.id}
                className="bg-white rounded-2xl border border-canvas-200 shadow-card overflow-hidden flex flex-col group hover:shadow-lg transition-all"
              >
                <button
                  onClick={() => {
                    onSelectProduct(sp);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="relative aspect-[3/4] bg-white p-2 sm:p-3 overflow-hidden"
                >
                  {sp.badge && (
                    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-forest-900 text-gold-300 text-[9px] font-bold">
                      {sp.badge}
                    </span>
                  )}
                  <img
                    src={sp.image}
                    alt={sp.name}
                    className="h-full w-full object-cover rounded-xl"
                  />
                </button>
                <div className="p-2.5 sm:p-4 pt-1 flex-1 flex flex-col">
                  <button
                    onClick={() => {
                      onSelectProduct(sp);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-left"
                  >
                    <h3 className="font-display font-bold text-sm sm:text-base text-forest-900 line-clamp-2 sm:line-clamp-1 group-hover:text-crimson-600">
                      {sp.name}
                    </h3>
                  </button>
                  <div className="mt-auto pt-2.5 flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base sm:text-lg text-crimson-600">
                      {formatTaka(sp.price, lang)}
                    </span>
                    <button
                      onClick={() =>
                        onAddToCart(
                          sp,
                          sp.sizes.includes('L') ? 'L' : sp.sizes[0] || 'M',
                          sp.colors[0]?.name || 'স্ট্যান্ডার্ড',
                          1,
                          sp.image
                        )
                      }
                      className="px-2.5 sm:px-3 py-1.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-[11px] font-bold transition-colors"
                    >
                      + {isEn ? 'Add' : 'যোগ'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Quick Order Jump Bar */}
      {!placedOrder && product.stock > 0 && (
        <div className="md:hidden fixed bottom-16 left-0 right-0 z-30 px-4 py-2.5 bg-white/95 backdrop-blur-md border-t border-canvas-200 shadow-[0_-4px_18px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] text-forest-600 font-medium">{isEn ? 'Total' : 'সর্বমোট'}</p>
            <p className="font-display text-lg font-bold text-crimson-600 leading-none">
              {formatTaka(total, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              document.getElementById('direct-order-section')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="flex-1 max-w-[220px] h-10 rounded-full bg-crimson-500 text-white font-display font-bold text-sm shadow"
          >
            {isEn ? 'Order Now ↓' : 'অর্ডার ফর্মে যান ↓'}
          </button>
        </div>
      )}
    </div>
  );
};

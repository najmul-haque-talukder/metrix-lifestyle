import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingBag,
  Check,
  Ruler,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Star,
  RotateCcw,
  Zap,
  Link2,
} from 'lucide-react';
import { Product, ProductSize } from '../types';
import { CATEGORY_LABELS, formatTaka, toBnNumber } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    size: ProductSize,
    color: string,
    qty: number,
    selectedImage?: string
  ) => void;
  onDirectOrder: (
    product: Product,
    size: ProductSize,
    color: string,
    qty: number,
    selectedImage?: string
  ) => void;
  onOpenSizeGuide: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onDirectOrder,
  onOpenSizeGuide,
}) => {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('L');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[0] || 'M');
      const firstColor = product.colors[0];
      setSelectedColor(firstColor?.name || 'স্ট্যান্ডার্ড');
      setActiveImage(firstColor?.image || product.image);
      setQty(1);
      setZoomActive(false);
    }
  }, [product]);

  if (!product) return null;

  const discountPct = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;
  const savings = product.comparePrice ? Math.max(0, product.comparePrice - product.price) : 0;

  // Build deduplicated gallery list (main image + each color's assigned image)
  const galleryItems: { url: string; colorName?: string }[] = [];
  const seenUrls = new Set<string>();
  const pushImg = (url: string | undefined, colorName?: string) => {
    if (!url || seenUrls.has(url)) return;
    seenUrls.add(url);
    galleryItems.push({ url, colorName });
  };
  pushImg(product.image);
  product.colors.forEach((c) => pushImg(c.image, c.name));

  const displayImage = activeImage || product.image;

  const handleSelectColor = (colorName: string, colorImage?: string) => {
    setSelectedColor(colorName);
    if (colorImage) {
      setActiveImage(colorImage);
    } else {
      setActiveImage(product.image);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-t-[28px] sm:rounded-[30px] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle bar */}
        <div className="md:hidden absolute top-2 left-1/2 -translate-x-1/2 z-20 h-1.5 w-12 rounded-full bg-forest-900/20" />
        <button
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="absolute top-3.5 right-3.5 z-20 h-10 w-10 rounded-full bg-white/95 hover:bg-forest-900 hover:text-white border border-canvas-200 flex items-center justify-center transition-colors shadow-sm"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Side: Editorial Image Gallery with Clean Hover Lens Zoom */}
        <div className="md:col-span-6 bg-canvas-100/90 p-4 pt-7 sm:p-7 flex flex-col gap-3 sm:gap-4 justify-center">
          <div
            className="relative w-full aspect-[4/3] sm:aspect-[4/5] max-h-[300px] sm:max-h-[480px] overflow-hidden rounded-[20px] sm:rounded-[22px] shadow-card bg-white cursor-zoom-in"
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
              <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-forest-900 text-gold-300 text-xs font-bold shadow-sm">
                {product.badge}
              </span>
            )}
            {discountPct > 0 && (
              <span className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-full bg-crimson-500 text-white text-xs font-bold shadow-sm">
                -{toBnNumber(discountPct)}%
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
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {galleryItems.map((g) => {
                const isSelected = displayImage === g.url;
                return (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => {
                      setActiveImage(g.url);
                      if (g.colorName) setSelectedColor(g.colorName);
                    }}
                    className={`relative h-16 w-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all bg-white ${
                      isSelected
                        ? 'border-forest-900 shadow-md'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={g.url} alt="" className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Clean Refined Product Details */}
        <div
          className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between bg-white"
          style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="space-y-4">
            {/* Meta Row: Category + Rating + Sold + Share Link */}
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="flex items-center flex-wrap gap-2.5">
                <span className="px-2.5 py-1 rounded-full bg-canvas-100 text-forest-800 font-bold">
                  {CATEGORY_LABELS[product.category]}
                </span>
                <span className="inline-flex items-center gap-1 text-gold-600 font-bold">
                  <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                  {toBnNumber(product.rating)}
                </span>
                <span className="text-forest-600/75">
                  · {toBnNumber(product.soldCount)}+ বিক্রি হয়েছে
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?product=${encodeURIComponent(
                    product.id
                  )}`;
                  navigator.clipboard?.writeText(shareUrl);
                  setLinkCopied(true);
                  setTimeout(() => setLinkCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-canvas-100 hover:bg-forest-900 text-forest-800 hover:text-gold-300 text-[11px] font-bold transition-colors"
                title="পণ্যের শেয়ার লিংক কপি করুন"
              >
                <Link2 className="h-3 w-3" />
                {linkCopied ? 'লিংক কপি হয়েছে!' : 'লিংক কপি'}
              </button>
            </div>

            {/* Title & Subtitle */}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest-900 leading-snug">
                {product.name}
              </h2>
              <p className="text-sm text-forest-600 mt-1">{product.subtitle}</p>
            </div>

            {/* Price Block */}
            <div className="flex items-center flex-wrap gap-3 py-3.5 px-4 rounded-2xl bg-canvas-100/80 border border-canvas-200/80">
              <span className="font-display text-3xl font-bold text-crimson-600 leading-none">
                {formatTaka(product.price)}
              </span>
              {product.comparePrice && (
                <span className="text-base text-forest-600/50 line-through">
                  {formatTaka(product.comparePrice)}
                </span>
              )}
              {savings > 0 && (
                <span className="ml-auto px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                  {formatTaka(savings)} সেভ করুন
                </span>
              )}
            </div>

            {/* Description & Fabric Spec */}
            <div className="space-y-2">
              <p className="text-sm text-forest-700 leading-relaxed">{product.description}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-forest-600 pt-1">
                <span>
                  <strong className="text-forest-900">ফ্যাব্রিক:</strong> {product.fabric}
                </span>
                <span>
                  <strong className="text-forest-900">ফিট:</strong> {product.fit}
                </span>
              </div>
            </div>

            {/* Color Selector (Switches Image Automatically!) */}
            <div className="pt-1">
              <p className="text-xs font-bold text-forest-900 mb-2">
                রঙ নির্বাচন করুন:{' '}
                <span className="text-crimson-600 font-semibold">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectColor(c.name, c.image)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                        active
                          ? 'border-forest-900 bg-forest-900 text-white shadow-sm'
                          : 'border-canvas-300 bg-white text-forest-800 hover:border-forest-700'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {c.image && (
                        <img
                          src={c.image}
                          alt=""
                          className="h-4 w-4 rounded-full object-cover border border-white/60"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-forest-900">সাইজ নির্বাচন করুন</p>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1 text-xs text-gold-600 hover:text-crimson-600 font-bold"
                >
                  <Ruler className="h-3.5 w-3.5" /> সাইজ গাইড
                </button>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`h-10 min-w-[48px] px-3.5 rounded-xl font-bold text-sm border transition-all ${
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
          </div>

          {/* Quantity + Dual Action Buttons + Trust Strip */}
          <div className="mt-6 pt-5 border-t border-canvas-200 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-canvas-300 rounded-full bg-canvas-50 h-12 px-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-display font-bold text-base">
                  {toBnNumber(qty)}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="h-9 w-9 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, selectedColor, qty, displayImage);
                  onClose();
                }}
                disabled={product.stock === 0}
                className="flex-1 h-12 rounded-full bg-forest-900 hover:bg-forest-800 disabled:bg-canvas-300 text-gold-300 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock === 0 ? 'স্টক শেষ' : 'কার্টে যোগ করুন'}
              </button>
            </div>

            {product.stock > 0 && (
              <button
                type="button"
                onClick={() => {
                  onDirectOrder(product, selectedSize, selectedColor, qty, displayImage);
                  onClose();
                }}
                className="w-full h-12 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md"
              >
                <Zap className="h-4 w-4" />
                এখনই সরাসরি অর্ডার করুন · {formatTaka(product.price * qty)}
              </button>
            )}

            {/* Trust Guarantees */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-forest-700">
              <div className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-canvas-50 border border-canvas-200/70">
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>স্টক: {toBnNumber(product.stock)}</span>
              </div>
              <div className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-canvas-50 border border-canvas-200/70">
                <Truck className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                <span>ক্যাশ অন ডেলিভারি</span>
              </div>
              <div className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-canvas-50 border border-canvas-200/70">
                <RotateCcw className="h-3.5 w-3.5 text-forest-700 shrink-0" />
                <span>৭ দিনে এক্সচেঞ্জ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

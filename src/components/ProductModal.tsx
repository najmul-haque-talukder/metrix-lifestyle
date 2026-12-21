import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Check, Ruler, ShieldCheck, Truck, Minus, Plus } from 'lucide-react';
import { Product, ProductSize } from '../types';
import { CATEGORY_LABELS, formatTaka, toBnNumber } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: ProductSize, color: string, qty: number) => void;
  onOpenSizeGuide: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOpenSizeGuide,
}) => {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('L');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[0] || 'M');
      setSelectedColor(product.colors[0]?.name || 'স্ট্যান্ডার্ড');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const discountPct = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-[28px] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 h-9 w-9 rounded-full bg-white/90 hover:bg-forest-900 hover:text-white border border-canvas-200 flex items-center justify-center transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image */}
        <div className="md:col-span-6 bg-canvas-100 p-6 flex items-center justify-center relative">
          {product.badge && (
            <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-forest-900 text-gold-300 text-xs font-bold">
              {product.badge}
            </span>
          )}
          <img
            src={product.image}
            alt={product.name}
            className="w-full max-h-[460px] object-cover rounded-2xl shadow-sm"
          />
        </div>

        {/* Right Details */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-forest-600/80 mb-1">
              {CATEGORY_LABELS[product.category]} · {product.fit}
            </p>
            <h2 className="font-display text-3xl font-bold text-forest-900 leading-snug">
              {product.name}
            </h2>
            <p className="text-sm text-forest-600 mt-1">{product.subtitle}</p>

            {/* Price */}
            <div className="flex items-center gap-3 mt-4 pb-4 border-b border-canvas-200">
              <span className="font-display text-3xl font-bold text-crimson-600">
                {formatTaka(product.price)}
              </span>
              {product.comparePrice && (
                <>
                  <span className="text-base text-forest-600/50 line-through">
                    {formatTaka(product.comparePrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-crimson-500/10 text-crimson-600 text-xs font-bold">
                    {toBnNumber(discountPct)}% ছাড়
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-forest-700 leading-relaxed mt-4">{product.description}</p>
            <p className="text-xs text-forest-600/80 mt-2">
              <span className="font-bold text-forest-900">ফ্যাব্রিক:</span> {product.fabric}
            </p>

            {/* Color Selector */}
            <div className="mt-5">
              <p className="text-xs font-bold text-forest-900 mb-2">
                রঙ: <span className="text-crimson-600 font-normal">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2.5 flex-wrap">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                        active
                          ? 'border-forest-900 bg-forest-900 text-white'
                          : 'border-canvas-300 bg-white text-forest-800 hover:border-forest-700'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-forest-900">সাইজ নির্বাচন করুন</p>
                <button
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1 text-xs text-gold-600 hover:text-crimson-600 font-medium"
                >
                  <Ruler className="h-3.5 w-3.5" /> সাইজ গাইড
                </button>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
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
          </div>

          {/* Quantity + Add to Cart */}
          <div className="mt-7 pt-5 border-t border-canvas-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-canvas-300 rounded-full bg-canvas-50 h-12 px-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-display font-bold text-base">
                  {toBnNumber(qty)}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="h-9 w-9 rounded-full hover:bg-canvas-200 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={() => {
                  onAddToCart(product, selectedSize, selectedColor, qty);
                  onClose();
                }}
                disabled={product.stock === 0}
                className="flex-1 h-12 rounded-full bg-crimson-500 hover:bg-crimson-600 disabled:bg-canvas-300 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock === 0 ? 'স্টক শেষ' : `ব্যাগে যোগ করুন · ${formatTaka(product.price * qty)}`}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-forest-600">
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-emerald-600" /> স্টক: {toBnNumber(product.stock)} টি
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-gold-600" /> ক্যাশ অন ডেলিভারি
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-forest-700" /> ৭ দিনে এক্সচেঞ্জ
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Search, ShoppingBag, SlidersHorizontal, ArrowLeft, Star, X } from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { CategorySlug, Product } from '../types';
import { formatNumber, formatTaka, getCategoryLabel } from '../utils/format';
import { Lang } from '../utils/i18n';

interface ShopCatalogProps {
  products: Product[];
  selectedCategory: CategorySlug | 'all';
  initialQuery: string;
  lang: Lang;
  onChangeCategory: (cat: CategorySlug | 'all') => void;
  onBackHome: () => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ShopCatalog: React.FC<ShopCatalogProps> = ({
  products,
  selectedCategory,
  initialQuery,
  lang,
  onChangeCategory,
  onBackHome,
  onOpenProduct,
  onQuickAdd,
}) => {
  const isEn = lang === 'en';
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        getCategoryLabel(p.category, lang).toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest')
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else list = [...list].sort((a, b) => b.soldCount - a.soldCount);

    return list;
  }, [products, selectedCategory, query, sortBy]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 min-h-[70vh]">
      {/* Header Banner */}
      <div className="bg-forest-900 rounded-[24px] p-6 sm:p-9 text-white mb-8 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-gold-400/20" />
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs text-gold-300 hover:text-gold-400 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {isEn ? 'Back to Home' : 'হোমে ফিরে যান'}
        </button>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold">
              {getCategoryLabel(selectedCategory, lang)}
            </h1>
            <p className="text-sm text-canvas-200/80 mt-1.5">
              {isEn
                ? `${formatNumber(filtered.length, 'en')} products found · Cash on delivery nationwide`
                : `মোট ${formatNumber(filtered.length, 'bn')}টি পণ্য পাওয়া গেছে · ক্যাশ অন ডেলিভারি সারা বাংলাদেশে`}
            </p>
          </div>
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-forest-700 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? 'Search product or fabric...' : 'পণ্য বা ফ্যাব্রিক খুঁজুন...'}
              className="w-full h-11 pl-10 pr-9 rounded-full bg-white text-forest-950 placeholder:text-forest-600/55 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600 hover:text-crimson-500"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Pills & Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => onChangeCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-display font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-forest-900 text-gold-300 shadow-sm'
                : 'bg-white border border-canvas-200 text-forest-700 hover:border-forest-900/30'
            }`}
          >
            {isEn ? 'All Collections' : 'সব কালেকশন'}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => onChangeCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-display font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-forest-900 text-gold-300 shadow-sm'
                  : 'bg-white border border-canvas-200 text-forest-700 hover:border-forest-900/30'
              }`}
            >
              {getCategoryLabel(cat.slug, lang)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="h-4 w-4 text-forest-700" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="h-10 px-3.5 rounded-full bg-white border border-canvas-200 text-sm text-forest-900 font-medium focus:outline-none focus:border-forest-900"
          >
            <option value="popular">{isEn ? 'Most Popular' : 'সবচেয়ে জনপ্রিয়'}</option>
            <option value="newest">{isEn ? 'Newest First' : 'নতুন কালেকশন'}</option>
            <option value="price-asc">{isEn ? 'Price: Low to High' : 'কম থেকে বেশি দাম'}</option>
            <option value="price-desc">{isEn ? 'Price: High to Low' : 'বেশি থেকে কম দাম'}</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-canvas-200 py-20 text-center px-4">
          <p className="font-display text-2xl font-bold text-forest-900 mb-2">
            কোনো পণ্য পাওয়া যায়নি
          </p>
          <p className="text-sm text-forest-600 mb-6">
            অন্য কোনো ক্যাটাগরি বা কীওয়ার্ড দিয়ে আবার চেষ্টা করুন।
          </p>
          <button
            onClick={() => {
              setQuery('');
              onChangeCategory('all');
            }}
            className="px-6 py-2.5 rounded-full bg-gold-400 text-forest-950 font-display font-bold text-sm"
          >
            সব পণ্য দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-canvas-200/90 shadow-card overflow-hidden flex flex-col group hover:shadow-lg transition-all duration-300 active:scale-[0.99]"
            >
              <button
                onClick={() => onOpenProduct(product)}
                className="relative aspect-[3/4] bg-white p-2 sm:p-3 overflow-hidden"
              >
                {product.badge && (
                  <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 px-2 py-0.5 rounded-full bg-forest-900 text-gold-300 text-[9px] sm:text-[10px] font-bold">
                    {product.badge}
                  </span>
                )}
                {product.stock <= 8 && (
                  <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 px-2 py-0.5 rounded-full bg-crimson-500 text-white text-[9px] sm:text-[10px] font-bold">
                    {isEn ? 'Low' : 'কম'}
                  </span>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover rounded-xl transition-transform duration-500 sm:group-hover:scale-105"
                />
              </button>

              <div className="p-2.5 sm:p-4 pt-1 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-forest-600/70 mb-0.5">
                  <span className="truncate pr-1">{getCategoryLabel(product.category, lang)}</span>
                  <span className="inline-flex items-center gap-0.5 text-gold-600 font-bold shrink-0">
                    <Star className="h-3 w-3 fill-gold-400 text-gold-400" />
                    {formatNumber(product.rating, lang)}
                  </span>
                </div>
                <button
                  onClick={() => onOpenProduct(product)}
                  className="text-left"
                >
                  <h3 className="font-display font-bold text-sm sm:text-lg text-forest-900 leading-snug line-clamp-2 sm:line-clamp-1 group-hover:text-crimson-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="hidden sm:block text-xs text-forest-600/75 mt-0.5 line-clamp-1">
                    {product.subtitle}
                  </p>
                </button>

                <div className="mt-auto pt-2.5 sm:pt-3 border-t border-canvas-100 flex items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <span className="font-display font-bold text-base sm:text-xl text-crimson-600">
                      {formatTaka(product.price, lang)}
                    </span>
                    {product.comparePrice && (
                      <span className="hidden sm:inline text-xs text-forest-600/45 line-through ml-1.5">
                        {formatTaka(product.comparePrice, lang)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onQuickAdd(product)}
                    disabled={product.stock === 0}
                    className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-forest-900 hover:bg-crimson-500 disabled:bg-canvas-300 text-gold-300 hover:text-white font-display font-bold text-[11px] sm:text-xs transition-colors shrink-0"
                  >
                    <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span className="hidden sm:inline">
                      {product.stock === 0
                        ? isEn
                          ? 'Sold Out'
                          : 'স্টক শেষ'
                        : isEn
                        ? 'Add to Cart'
                        : 'কার্টে যোগ'}
                    </span>
                    <span className="sm:hidden">{product.stock === 0 ? '×' : isEn ? 'Add' : 'যোগ'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

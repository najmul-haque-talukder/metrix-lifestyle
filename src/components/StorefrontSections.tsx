import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  Ruler,
  RotateCcw,
  ShoppingBag,
  Compass,
  Clock,
  Tag,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  TRENDING_SLIDERS,
} from '../data/seed';
import { CategorySlug, DropEvent, LookbookStory, Product, StoreSettings, StyleGuide } from '../types';
import { formatTaka, toBnNumber } from '../utils/format';
import { Lang, TRANSLATIONS } from '../utils/i18n';

interface StorefrontSectionsProps {
  products: Product[];
  drops: DropEvent[];
  styleGuides: StyleGuide[];
  lookbookStories: LookbookStory[];
  settings: StoreSettings;
  lang: Lang;
  onSelectCategory: (cat: CategorySlug | 'all') => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenSizeGuide: () => void;
  onOpenTrackOrder: () => void;
}

export const StorefrontSections: React.FC<StorefrontSectionsProps> = ({
  products,
  drops,
  styleGuides,
  lookbookStories,
  settings,
  lang,
  onSelectCategory,
  onOpenProduct,
  onQuickAdd,
  onOpenSizeGuide,
  onOpenTrackOrder,
}) => {
  const t = TRANSLATIONS[lang];
  // Expanding Accordion Strip (hover or click expands smoothly!)
  const [activeTrend, setActiveTrend] = useState(3);
  // Selected Style Guide modal reader
  const [openGuide, setOpenGuide] = useState<StyleGuide | null>(null);
  // Lookbook Story Selector
  const [activeStory, setActiveStory] = useState(0);
  // Drops filter tab
  const [dropFilter, setDropFilter] = useState<'all' | 'collection' | 'offer' | 'popup'>('all');
  // Clothesline scroll ref (clean native horizontal scrolling, no scroll locking!)
  const rackRef = useRef<HTMLDivElement>(null);

  const hangingProducts = products.filter((p) => p.hangingRack !== false);
  const filteredDrops =
    dropFilter === 'all' ? drops : drops.filter((d) => d.category === dropFilter);

  const scrollRack = (dir: 'left' | 'right') => {
    if (!rackRef.current) return;
    rackRef.current.scrollBy({
      left: dir === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  const featuredCats = CATEGORIES.slice(0, 5);
  const safeStories = lookbookStories.length ? lookbookStories : [];
  const currentStory = safeStories[activeStory % Math.max(1, safeStories.length)];
  const featuredGuide = styleGuides[0];

  return (
    <>
      {/* ====================================================================
          1. EXPANDING TRENDING ACCORDION STRIP ("বর্তমানে জনপ্রিয়")
          ==================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-10 sm:pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.trendingEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.trendingTitle1} <span className="text-crimson-500">{t.trendingTitle2}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {TRENDING_SLIDERS.slice(0, 5).map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setActiveTrend(idx)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  activeTrend === idx
                    ? 'bg-forest-900 text-gold-300 shadow-sm'
                    : 'bg-canvas-200/70 text-forest-700 hover:bg-canvas-200'
                }`}
              >
                {item.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Expanding Vertical Slivers (Smooth Hover Collapse/Expand!) */}
        <div className="hidden md:flex gap-3 h-[385px]">
          {TRENDING_SLIDERS.map((item, idx) => {
            const isActive = idx === activeTrend;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveTrend(idx)}
                onClick={() => onSelectCategory(item.category)}
                style={{
                  flex: isActive ? '3.8 1 0%' : '0.58 1 0%',
                  transition: 'flex 2200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 900ms ease, box-shadow 900ms ease',
                }}
                className={`relative overflow-hidden rounded-[22px] cursor-pointer will-change-[flex] group ${
                  isActive ? 'shadow-xl opacity-100' : 'opacity-90 hover:opacity-100'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 transition-colors duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-forest-950/15'
                      : 'bg-forest-950/55 group-hover:bg-forest-950/40'
                  }`}
                />

                {/* Collapsed Vertical Title */}
                {!isActive && (
                  <div className="relative h-full flex flex-col items-center justify-between py-5 text-white">
                    <span className="h-6 w-6 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-[10px] font-bold">
                      {toBnNumber(idx + 1)}
                    </span>
                    <span className="writing-vertical font-display font-bold text-lg tracking-wide text-white/95 drop-shadow">
                      {item.title}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                  </div>
                )}

                {/* Expanded Active Content */}
                {isActive && (
                  <div className="relative h-full p-7 flex flex-col justify-between text-white">
                    <div className="flex items-start justify-between animate-fade-in">
                      <span className="px-3.5 py-1 rounded-full bg-crimson-500 text-white border border-white/25 text-xs font-bold shadow-md">
                        {item.tag}
                      </span>
                      <span className="h-16 w-16 rounded-2xl border border-dashed border-gold-400 bg-forest-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-center rotate-6 shadow-md">
                        <span className="text-[9px] text-gold-300 font-expanded">METRIX</span>
                        <span className="font-display font-bold text-sm leading-none text-white">২০২৬</span>
                      </span>
                    </div>

                    <div className="max-w-md animate-hero-up">
                      <h3 className="font-display text-3xl lg:text-4xl font-bold leading-snug mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-canvas-100/90 leading-relaxed mb-5">
                        {item.subtitle}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCategory(item.category);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-sm transition-all active:scale-95"
                      >
                        <span>{t.viewDetails}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Horizontal Snap-Scroll Cards */}
        <div className="flex md:hidden gap-3.5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory -mx-4 px-4">
          {TRENDING_SLIDERS.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectCategory(item.category)}
              className="relative min-w-[265px] h-[310px] rounded-2xl overflow-hidden text-left shrink-0 snap-start active:scale-[0.98] transition-transform shadow-md bg-forest-950"
            >
              <img src={item.image} alt={item.title} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/55 to-forest-950/10" />
              <span className="absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full bg-crimson-500 text-white text-[11px] font-bold shadow-md">
                {item.tag}
              </span>
              <div className="relative z-10 h-full p-5 flex flex-col justify-end text-white">
                <h3 className="font-display text-2xl font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                  {item.title}
                </h3>
                <p className="text-xs text-white/90 mt-1 line-clamp-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ====================================================================
          2. FEATURED COLLECTIONS BENTO GRID ("ফিচার্ড কালেকশন" — 01 to 05)
          ==================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.featuredEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.featuredTitle1} <span className="text-crimson-500">{t.featuredTitle2}</span>
            </h2>
          </div>
          <button
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-1 text-sm font-display font-bold text-forest-700 hover:text-crimson-500 transition-colors"
          >
            {t.seeAll} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Big Card 01 */}
          <button
            onClick={() => onSelectCategory(featuredCats[0].slug)}
            className="lg:col-span-6 relative min-h-[320px] lg:min-h-[380px] rounded-[22px] overflow-hidden group text-left bg-forest-900"
          >
            <img
              src="/images/cat-mens.jpg"
              alt={featuredCats[0].label}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-transparent" />
            <span className="absolute top-4 left-5 font-display text-6xl sm:text-7xl font-bold text-white/30 leading-none select-none">
              ০১
            </span>
            <div className="relative h-full p-6 sm:p-8 flex flex-col justify-end text-white">
              <span className="inline-block self-start px-2.5 py-0.5 rounded-full bg-gold-400 text-forest-950 text-[11px] font-bold mb-2">
                {featuredCats[0].countLabel}
              </span>
              <h3 className="font-display text-3xl font-bold">{featuredCats[0].label}</h3>
              <p className="text-sm text-canvas-200/90 mt-1">{featuredCats[0].subtitle}</p>
            </div>
          </button>

          {/* Right 2x2 Grid: 02, 03, 04, 05 */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {featuredCats.slice(1, 5).map((cat, i) => (
              <button
                key={cat.slug}
                onClick={() => onSelectCategory(cat.slug)}
                className="relative min-h-[165px] lg:min-h-[182px] rounded-[20px] overflow-hidden group text-left bg-forest-900"
              >
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-forest-950/15" />
                <span className="absolute top-2.5 left-3.5 font-display text-4xl font-bold text-white/35 leading-none select-none">
                  ০{toBnNumber(i + 2)}
                </span>
                <div className="relative h-full p-4 flex flex-col justify-end text-white">
                  <span className="text-[10px] text-gold-300 font-medium">{cat.countLabel}</span>
                  <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                    {cat.label}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. STYLE GUIDE SPLIT ("কেনার আগে জানুন")
          ==================================================================== */}
      <section id="guides" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.guideEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.guideTitle1} <span className="text-crimson-500">{t.guideTitle2}</span>
            </h2>
          </div>
          <button
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-1 text-sm font-display font-bold text-forest-700 hover:text-crimson-500 transition-colors"
          >
            {t.utilSize} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Feature Article */}
          {featuredGuide && (
            <div
              onClick={() => setOpenGuide(featuredGuide)}
              className="lg:col-span-6 relative min-h-[340px] rounded-[22px] overflow-hidden cursor-pointer group bg-forest-900"
            >
              <img
                src={featuredGuide.image}
                alt={featuredGuide.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/50 to-transparent" />
              <div className="relative h-full p-7 flex flex-col justify-end text-white">
                <span className="inline-block self-start px-3 py-1 rounded-full bg-gold-400 text-forest-950 text-xs font-bold mb-3">
                  {featuredGuide.tag}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug mb-2">
                  {featuredGuide.title}
                </h3>
                <p className="text-xs text-canvas-200/80 inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> {featuredGuide.readTime}
                </p>
              </div>
            </div>
          )}

          {/* Right Numbered Editorial Q&A List */}
          <div className="lg:col-span-6 bg-white rounded-[22px] border border-canvas-200/90 shadow-card p-4 sm:p-5 divide-y divide-canvas-200/80">
            {styleGuides.slice(1).map((guide, i) => (
              <button
                key={guide.id}
                onClick={() => setOpenGuide(guide)}
                className="w-full py-3 first:pt-1 last:pb-1 flex items-center gap-3.5 group text-left hover:bg-canvas-50/80 px-2 -mx-2 rounded-xl transition-colors"
              >
                <span className="font-display font-bold text-sm text-forest-600/50 w-5 shrink-0">
                  ০{toBnNumber(i + 1)}
                </span>
                <img
                  src={guide.image}
                  alt={guide.title}
                  className="h-11 w-14 rounded-lg object-cover shrink-0 border border-canvas-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-[15px] text-forest-900 group-hover:text-crimson-600 transition-colors truncate">
                    {guide.title}
                  </p>
                  <p className="text-[11px] text-forest-600/70 mt-0.5">
                    {guide.tag} · {guide.readTime}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-canvas-300 group-hover:text-crimson-500 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. DARK BENTO UTILITY HUB ("স্টাইলের সব সরঞ্জাম, এক সাথে")
          ==================================================================== */}
      <section className="relative bg-canvas-50 bg-editorial-grid py-16 my-6 border-y border-canvas-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.hubEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.hubTitle1} <span className="text-crimson-500">{t.hubTitle2}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Tall Dark Card (Like Emergency Call Card in Screenshot!) */}
            <div className="lg:col-span-5 rounded-[24px] bg-forest-900 text-white p-7 flex flex-col justify-between relative overflow-hidden min-h-[280px]">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
              <div className="flex items-start justify-between">
                <span className="px-3 py-1 rounded-full bg-white/10 text-gold-300 text-xs font-medium">
                  সরাসরি সহায়তা
                </span>
                <div className="h-16 w-16 rounded-2xl bg-crimson-500/20 border border-crimson-500/40 flex items-center justify-center text-crimson-500">
                  <Phone className="h-8 w-8" />
                </div>
              </div>
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold mb-2">কাস্টমার কেয়ার ও হটলাইন</h3>
                <p className="text-sm text-canvas-200/80 leading-relaxed mb-5">
                  সাইজ নির্বাচন, বাল্ক অর্ডার বা দ্রুত ডেলিভারির যেকোনো প্রয়োজনে প্রতিদিন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত আমাদের টিম প্রস্তুত।
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-crimson-500 text-white font-display font-bold text-sm">
                    <Phone className="h-4 w-4" />
                    {settings.phone}
                  </span>
                  <button
                    onClick={onOpenTrackOrder}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-gold-300 font-display font-bold text-sm transition-colors"
                  >
                    অর্ডার ট্র্যাক
                  </button>
                </div>
              </div>
            </div>

            {/* Right Bento Cluster */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-[22px] bg-forest-850 text-white p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs text-canvas-300/80">সারা বাংলাদেশে ডেলিভারি</span>
                  <div className="h-11 w-11 rounded-full bg-[#f0e5c8] text-forest-950 flex items-center justify-center">
                    <Truck className="h-5 w-5" />
                  </div>
                </div>
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">দ্রুত হোম ডেলিভারি</h4>
                  <p className="text-xs text-canvas-200/80 mt-1.5">
                    ঢাকায় {formatTaka(settings.dhakaDelivery)} (২৪-৪৮ ঘণ্টা) · ঢাকার বাইরে {formatTaka(settings.outsideDelivery)}। {formatTaka(settings.freeDeliveryMin)}+ অর্ডারে ফ্রি!
                  </p>
                </div>
              </div>

              <div className="rounded-[22px] bg-forest-850 text-white p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs text-canvas-300/80">নিখুঁত মাপের নিশ্চয়তা</span>
                  <div className="h-11 w-11 rounded-full bg-gold-400/20 text-gold-300 flex items-center justify-center">
                    <Ruler className="h-5 w-5" />
                  </div>
                </div>
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">সাইজ ও ফিট গাইড</h4>
                  <p className="text-xs text-canvas-200/80 mt-1.5 mb-3">
                    S থেকে XXL পর্যন্ত প্রতিটি পোশাকের সঠিক বুক ও দৈর্ঘ্যের মাপ দেখে নিন।
                  </p>
                  <button
                    onClick={onOpenSizeGuide}
                    className="text-xs font-display font-bold text-gold-300 border-b border-gold-400/60 pb-0.5 hover:text-gold-400"
                  >
                    চার্ট খুলুন →
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2 rounded-[22px] bg-forest-850 text-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-xl bg-white/10 text-gold-300 flex items-center justify-center shrink-0">
                    <RotateCcw className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-base">৭ দিনে সহজ এক্সচেঞ্জ</p>
                    <p className="text-[11px] text-canvas-300/75">ঝামেলাহীন সাইজ পরিবর্তন</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-xl bg-white/10 text-gold-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-base">১০০% কোয়ালিটি চেক</p>
                    <p className="text-[11px] text-canvas-300/75">প্রিমিয়াম কটন ও লিনেন</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-xl bg-white/10 text-gold-300 flex items-center justify-center shrink-0">
                    <Tag className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-base">কোড: METRIX10</p>
                    <p className="text-[11px] text-canvas-300/75">প্রথম অর্ডারে ১০% ছাড়</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. SIGNATURE STICKY SCROLL-DRIVEN CLOTHESLINE RACK ("পছন্দের পোশাক")
             Locks vertically on desktop, glides right through products, then continues down!
          ==================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.rackEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.rackTitle1} <span className="text-crimson-500">{t.rackTitle2}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollRack('left')}
              className="h-9 w-9 rounded-full border border-canvas-300 bg-white hover:bg-forest-900 hover:text-gold-300 hover:border-forest-900 flex items-center justify-center transition-colors"
              aria-label="আগের পণ্য"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scrollRack('right')}
              className="h-9 w-9 rounded-full border border-canvas-300 bg-white hover:bg-forest-900 hover:text-gold-300 hover:border-forest-900 flex items-center justify-center transition-colors"
              aria-label="পরের পণ্য"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onSelectCategory('all')}
              className="hidden sm:inline-flex items-center gap-1 ml-2 text-sm font-display font-bold text-forest-700 hover:text-crimson-500"
            >
              সব দেখুন <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Braided Rope + Hanging Product Cards with Hanger Hook Icon */}
        <div className="relative pt-8">
          {/* Rope Anchor Knots (Left & Right) */}
          <div className="absolute left-0 top-[26px] z-10 h-4 w-4 rounded-full bg-forest-900 border-2 border-gold-400 shadow-md" />
          <div className="absolute right-0 top-[26px] z-10 h-4 w-4 rounded-full bg-forest-900 border-2 border-gold-400 shadow-md" />
          {/* The Braided Horizontal Clothesline Rope */}
          <div className="clothesline-rope absolute left-2 right-2 top-[32px] z-0 rounded-full" />

          <div
            ref={rackRef}
            className="relative z-10 flex gap-5 overflow-x-auto no-scrollbar pb-4 pt-0 px-3 snap-x snap-mandatory"
          >
            {hangingProducts.map((product) => (
              <div
                key={product.id}
                className="relative min-w-[232px] max-w-[232px] snap-start flex flex-col items-center group"
              >
                <div className="hanging-card-inner w-full flex flex-col items-center">
                  {/* Realistic Clothesline Hook + Wooden Clothespin Icon */}
                  <div className="relative z-20 -mb-2 flex flex-col items-center select-none pointer-events-none">
                    <svg
                      viewBox="0 0 44 42"
                      className="h-11 w-11 drop-shadow-md"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Rope grip ring looping over the braided line */}
                      <circle cx="22" cy="11" r="6" stroke="#b69262" strokeWidth="3.2" fill="#fafbf9" />
                      {/* Wooden Clothespin Body */}
                      <rect x="16.5" y="13" width="11" height="17" rx="3" fill="#c99c63" stroke="#5c4123" strokeWidth="1.3" />
                      <line x1="16.5" y1="21.5" x2="27.5" y2="21.5" stroke="#5c4123" strokeWidth="1.3" />
                      <circle cx="22" cy="21.5" r="2" fill="#e5ad43" stroke="#5c4123" strokeWidth="1" />
                      {/* Hanger shoulders gripping the card */}
                      <path
                        d="M22 30L9 39H35L22 30Z"
                        fill="#142c27"
                        stroke="#0d1f1b"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Hanging Card Body */}
                  <div className="w-full bg-white rounded-2xl border border-canvas-200/90 shadow-card overflow-hidden transition-shadow duration-300 group-hover:shadow-xl">
                  <button
                    onClick={() => onOpenProduct(product)}
                    className="relative block w-full aspect-[3/4] bg-white overflow-hidden p-3"
                  >
                    {product.badge && (
                      <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-forest-900 text-gold-300 text-[10px] font-bold">
                        {product.badge}
                      </span>
                    )}
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover rounded-xl"
                    />
                  </button>
                  <div className="p-3.5 pt-1 border-t border-canvas-100">
                    <button
                      onClick={() => onOpenProduct(product)}
                      className="block text-left w-full"
                    >
                      <h3 className="font-display font-bold text-[15px] text-forest-900 truncate group-hover:text-crimson-600 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-forest-600/70 truncate mt-0.5">
                        {product.subtitle}
                      </p>
                    </button>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display font-bold text-base text-crimson-600">
                          {formatTaka(product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-[11px] text-forest-600/45 line-through ml-1.5">
                            {formatTaka(product.comparePrice)}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onQuickAdd(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-canvas-100 hover:bg-forest-900 text-forest-900 hover:text-gold-300 border border-canvas-200 hover:border-forest-900 text-[11px] font-display font-bold transition-colors"
                      >
                        <ShoppingBag className="h-3 w-3" />
                        {t.buyBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            ))}

            {/* End-of-rope "View All" Card */}
            <div className="relative min-w-[200px] max-w-[200px] snap-start flex flex-col items-center group">
              <div className="hanging-card-inner w-full flex flex-col items-center">
                <div className="relative z-20 -mb-2 flex flex-col items-center select-none pointer-events-none">
                  <svg viewBox="0 0 44 42" className="h-11 w-11 drop-shadow-md" fill="none">
                    <circle cx="22" cy="11" r="6" stroke="#b69262" strokeWidth="3.2" fill="#fafbf9" />
                    <rect x="16.5" y="13" width="11" height="17" rx="3" fill="#c99c63" stroke="#5c4123" strokeWidth="1.3" />
                    <path d="M22 30L9 39H35L22 30Z" fill="#142c27" stroke="#0d1f1b" strokeWidth="1.4" strokeLinejoin="round" />
                  </svg>
                </div>
                <button
                  onClick={() => onSelectCategory('all')}
                  className="w-full min-h-[340px] rounded-2xl bg-forest-900 text-white border border-forest-800 shadow-card p-6 flex flex-col items-center justify-center text-center gap-4 hover:bg-forest-800 transition-colors"
                >
                  <div className="h-14 w-14 rounded-full bg-gold-400 text-forest-950 flex items-center justify-center">
                    <ArrowRight className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-gold-300">
                      {lang === 'en' ? 'View All' : 'সব কালেকশন'}
                    </p>
                    <p className="text-xs text-canvas-200/80 mt-1">
                      {lang === 'en'
                        ? `Explore all ${products.length} items`
                        : `মোট ${toBnNumber(products.length)}টি পণ্য দেখুন`}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
          {/* Right edge scroll hint fade */}
          <div className="pointer-events-none hidden sm:block absolute right-0 top-14 bottom-4 w-14 bg-gradient-to-l from-canvas-100 to-transparent z-20" />
        </div>
      </section>

      {/* ====================================================================
          6. DARK LOOKBOOK STORY SECTION ("একটা স্টাইল কাহিনী")
          ==================================================================== */}
      <section
        id="lookbook"
        className="relative bg-forest-950 text-white py-16 lg:py-20 overflow-hidden"
      >
        {/* Giant Background Watermark Typography */}
        <div className="pointer-events-none select-none absolute right-6 top-4 font-display font-bold text-[120px] sm:text-[180px] leading-normal text-white/[0.03] tracking-normal">
          {t.lookbookWatermark}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] font-medium text-gold-300/80 mb-1 flex items-center gap-2">
                <span className="h-[1px] w-5 bg-gold-400/60" />
                {t.lookbookEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {t.lookbookTitle1} <span className="text-crimson-500">{t.lookbookTitle2}</span>
              </h2>
            </div>
            <button
              onClick={() => onSelectCategory('all')}
              className="text-sm font-display font-bold text-gold-300 hover:text-gold-400 inline-flex items-center gap-1"
            >
              সব কালেকশন <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {currentStory && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Featured Story Card */}
            <div className="lg:col-span-8 relative min-h-[340px] sm:min-h-[390px] rounded-[24px] overflow-hidden bg-forest-900 group">
              <img
                src={currentStory.image}
                alt={currentStory.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/50 to-transparent" />

              {/* Decorative Compass/Seal Badge */}
              <div className="absolute top-5 right-5 h-14 w-14 rounded-full bg-white/95 text-forest-900 flex items-center justify-center shadow-lg">
                <Compass className="h-7 w-7 text-crimson-500" />
              </div>

              <div className="relative h-full p-7 sm:p-9 flex flex-col justify-end">
                <span className="text-xs text-gold-300 font-medium mb-2">
                  {currentStory.date} · {currentStory.author}
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-bold leading-snug mb-2.5 max-w-xl">
                  {currentStory.title}
                </h3>
                <p className="text-sm text-canvas-200/85 max-w-xl leading-relaxed mb-6">
                  {currentStory.subtitle}
                </p>
                <button
                  onClick={() => onSelectCategory('panjabi')}
                  className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-sm transition-all"
                >
                  <span>কালেকশনটি দেখুন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Story Selector List */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                {safeStories.map((story, idx) => {
                  const isActive = idx === activeStory % safeStories.length;
                  return (
                    <button
                      key={story.id}
                      onClick={() => setActiveStory(idx)}
                      className={`w-full flex items-center gap-3.5 p-3 rounded-2xl border text-left transition-all ${
                        isActive
                          ? 'bg-forest-800 border-gold-400/50 shadow-md'
                          : 'bg-forest-900/60 border-white/10 hover:bg-forest-800/70'
                      }`}
                    >
                      <img
                        src={story.image}
                        alt={story.title}
                        className="h-14 w-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`font-display font-bold text-base truncate ${
                            isActive ? 'text-gold-300' : 'text-white'
                          }`}
                        >
                          {story.title}
                        </p>
                        <p className="text-[11px] text-canvas-300/75 mt-0.5">{story.date}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <span className="font-display text-2xl font-bold text-white">
                  ০{toBnNumber((activeStory % safeStories.length) + 1)}
                  <span className="text-canvas-300/40 text-base">
                    {' '}
                    / ০{toBnNumber(safeStories.length)}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setActiveStory(
                        (prev) => (prev - 1 + safeStories.length) % safeStories.length
                      )
                    }
                    className="h-9 w-9 rounded-full border border-white/20 hover:bg-gold-400 hover:text-forest-950 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setActiveStory((prev) => (prev + 1) % safeStories.length)}
                    className="h-9 w-9 rounded-full border border-white/20 hover:bg-gold-400 hover:text-forest-950 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          7. UPCOMING DROPS & EVENTS ("আসন্ন ড্রপ ও ইভেন্ট")
          ==================================================================== */}
      <section id="drops" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-medium text-forest-600/70 mb-1 flex items-center gap-2">
              <span className="h-[1px] w-5 bg-forest-600/40" />
              {t.dropsEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
              {t.dropsTitle1} <span className="text-crimson-500">{t.dropsTitle2}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'all', label: 'সব' },
              { id: 'collection', label: 'নতুন ড্রপ' },
              { id: 'offer', label: 'অফার' },
              { id: 'popup', label: 'পপ-আপ' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDropFilter(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
                  dropFilter === tab.id
                    ? 'bg-crimson-500 text-white'
                    : 'bg-white border border-canvas-200 text-forest-700 hover:bg-canvas-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDrops.map((drop) => (
            <div
              key={drop.id}
              onClick={() => onSelectCategory('all')}
              className="bg-white rounded-2xl border border-canvas-200/90 shadow-card p-3 flex items-center gap-4 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group"
            >
              <div className="relative h-24 w-24 rounded-xl overflow-hidden shrink-0">
                <img
                  src={drop.image}
                  alt={drop.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-forest-900/90 text-gold-300 text-[9px] font-bold">
                  {drop.tag}
                </span>
              </div>
              <div className="min-w-0 flex-1 pr-2">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-display text-3xl font-bold text-forest-900 leading-none">
                    {drop.day}
                  </span>
                  <span className="text-xs font-medium text-crimson-500">{drop.month}</span>
                </div>
                <h3 className="font-display font-bold text-base text-forest-900 group-hover:text-crimson-600 transition-colors leading-snug truncate">
                  {drop.title}
                </h3>
                <p className="text-xs text-forest-600/75 mt-1 line-clamp-2">{drop.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          8. DARK CTA BANNER ("স্টাইল খুঁজুন, আপনার মতো করে")
          ==================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-forest-900 via-forest-850 to-forest-950 px-8 py-12 sm:px-14 sm:py-16 text-white">
          <div className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center">
            <div className="h-60 w-60 rounded-full border border-white/10 flex items-center justify-center">
              <div className="h-44 w-44 rounded-full border border-gold-400/25 flex items-center justify-center">
                <div className="h-24 w-24 rounded-full bg-forest-950 border-2 border-gold-400/60 flex flex-col items-center justify-center text-center">
                  <Sparkles className="h-5 w-5 text-gold-400 mb-1" />
                  <span className="font-expanded text-[9px] text-gold-300 tracking-widest">
                    METRIX
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-lg">
            <p className="text-xs text-gold-300 font-medium mb-2">{t.ctaEyebrow}</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-[1.3] mb-4">
              {t.ctaTitle1} <br />
              <span className="text-gold-400">{t.ctaTitle2}</span>
            </h2>
            <p className="text-sm text-canvas-200/80 mb-7 leading-relaxed">
              {t.ctaDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onSelectCategory('all')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-sm transition-all active:scale-95"
              >
                {t.ctaBtn}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onOpenSizeGuide}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white font-display font-bold text-sm transition-colors"
              >
                {t.utilSize}
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* Style Guide Q&A Reader Modal */}
      {openGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setOpenGuide(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
          >
            <div className="relative h-52 bg-forest-900 shrink-0">
              <img
                src={openGuide.image}
                alt={openGuide.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-transparent to-transparent" />
              <button
                onClick={() => setOpenGuide(null)}
                className="absolute top-3.5 right-3.5 h-9 w-9 rounded-full bg-white/90 hover:bg-forest-900 hover:text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="absolute bottom-4 left-6 px-3 py-1 rounded-full bg-gold-400 text-forest-950 text-xs font-bold">
                {openGuide.tag} · {openGuide.readTime}
              </span>
            </div>
            <div className="p-6 overflow-y-auto space-y-3">
              <h3 className="font-display text-2xl font-bold text-forest-900 leading-snug">
                {openGuide.title}
              </h3>
              <p className="text-sm text-forest-800 leading-relaxed whitespace-pre-line">
                {openGuide.content}
              </p>
              <div className="pt-3 flex justify-end">
                <button
                  onClick={() => setOpenGuide(null)}
                  className="px-5 py-2 rounded-full bg-forest-900 text-gold-300 font-display font-bold text-xs"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

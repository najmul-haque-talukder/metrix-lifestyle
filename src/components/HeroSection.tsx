import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { CategorySlug, HeroSlide } from '../types';
import { Lang, TRANSLATIONS } from '../utils/i18n';

interface HeroSectionProps {
  lang: Lang;
  slides: HeroSlide[];
  overlayOpacity?: number;
  onSearch: (query: string) => void;
  onSelectCategory: (cat: CategorySlug | 'all') => void;
}

const POPULAR_ROUTES: { label: string; labelEn: string; category: CategorySlug }[] = [
  { label: 'পোলো', labelEn: 'Polo', category: 'polo' },
  { label: 'ওভারসাইজ টি', labelEn: 'Oversized Tee', category: 'tshirt' },
  { label: 'পাঞ্জাবি', labelEn: 'Panjabi', category: 'panjabi' },
  { label: 'হুডি', labelEn: 'Hoodie', category: 'hoodie' },
  { label: 'লিনেন শার্ট', labelEn: 'Linen Shirt', category: 'shirt' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  slides,
  overlayOpacity = 35,
  onSearch,
  onSelectCategory,
}) => {
  const alpha = Math.min(0.95, Math.max(0, overlayOpacity / 100));
  const t = TRANSLATIONS[lang];
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeSlides = slides.filter((s) => s.active);
  const safeSlides = activeSlides.length > 0 ? activeSlides : slides;
  const currentIdx = safeSlides.length ? activeIdx % safeSlides.length : 0;
  const currentSlide = safeSlides[currentIdx];

  useEffect(() => {
    if (paused || safeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % safeSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, safeSlides.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const goPrev = () => {
    if (!safeSlides.length) return;
    setActiveIdx((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  };

  const goNext = () => {
    if (!safeSlides.length) return;
    setActiveIdx((prev) => (prev + 1) % safeSlides.length);
  };

  const eyebrow = currentSlide
    ? isEn
      ? currentSlide.eyebrowEn || currentSlide.eyebrow
      : currentSlide.eyebrow
    : t.heroEyebrow;
  const title = currentSlide
    ? isEn
      ? currentSlide.titleEn || currentSlide.title
      : currentSlide.title
    : t.heroTitle1;
  const highlight = currentSlide
    ? isEn
      ? currentSlide.highlightEn || currentSlide.highlight
      : currentSlide.highlight
    : t.heroTitleHighlight;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const diff = touchStartX.current - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 45) {
            if (diff > 0) goNext();
            else goPrev();
          }
          touchStartX.current = null;
        }
        setPaused(false);
      }}
      className="relative min-h-[470px] sm:min-h-[550px] lg:min-h-[610px] w-full overflow-hidden bg-forest-950 flex items-center group"
    >
      {/* Crossfading Slide Backgrounds */}
      {safeSlides.map((slide, idx) => (
        <img
          key={slide.id}
          src={slide.image}
          alt={isEn ? slide.titleEn || slide.title : slide.title}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
            idx === currentIdx ? 'opacity-100 scale-[1.01]' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      {/* Adjustable Deep Pine Gradient Overlay (Controlled from Admin!) */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `linear-gradient(90deg, rgba(8,20,17,${Math.min(
            0.95,
            alpha * 1.45
          )}) 0%, rgba(13,31,27,${alpha}) 55%, rgba(8,20,17,${alpha * 0.25}) 100%)`,
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(0deg, rgba(8,20,17,${alpha * 0.85}) 0%, rgba(8,20,17,0) 45%, rgba(8,20,17,${alpha * 0.3}) 100%)`,
        }}
      />

      {/* Subtle Corner Viewfinder Brackets */}
      <div className="pointer-events-none hidden md:block absolute top-6 left-6 h-5 w-5 border-t border-l border-white/40" />
      <div className="pointer-events-none hidden md:block absolute top-6 right-6 h-5 w-5 border-t border-r border-white/40" />
      <div className="pointer-events-none hidden md:block absolute bottom-6 left-6 h-5 w-5 border-b border-l border-white/40" />
      <div className="pointer-events-none hidden md:block absolute bottom-6 right-6 h-5 w-5 border-b border-r border-white/40" />

      {/* Desktop Slider Arrows */}
      {safeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-forest-950/45 hover:bg-gold-400 text-white hover:text-forest-950 border border-white/25 backdrop-blur-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-forest-950/45 hover:bg-gold-400 text-white hover:text-forest-950 border border-white/25 backdrop-blur-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full py-12 sm:py-16 lg:py-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-forest-950/50 border border-white/30 backdrop-blur-sm mb-5 animate-hero-up">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
            <span className="text-white text-xs sm:text-sm font-medium tracking-wide">
              {eyebrow}
            </span>
          </div>

          <h1
            key={currentSlide?.id || 'default'}
            className="font-display text-[36px] sm:text-5xl lg:text-[64px] font-bold text-white leading-[1.2] tracking-normal mb-3 animate-hero-up drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)]"
          >
            <span className="block">{title}</span>
            <span className="block text-gold-300 mt-1">
              {highlight}
              <span className="text-crimson-500">.</span>
            </span>
          </h1>

          <p className="text-sm sm:text-base text-canvas-100/90 max-w-lg leading-relaxed mb-6 animate-hero-up-delay drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            {isEn
              ? 'Breathable cotton, refined linen, and modern everyday silhouettes crafted for Bangladesh.'
              : 'বাংলাদেশের আবহাওয়ায় আরামদায়ক প্রিমিয়াম কটন ও লিনেনের আধুনিক ও পরিচ্ছন্ন ফ্যাশন।'}
          </p>

          {/* Signature Ticket-Style Search Widget */}
          <form
            onSubmit={handleSubmit}
            className="bg-white/95 backdrop-blur-md rounded-[22px] shadow-ticket flex flex-col sm:flex-row items-stretch overflow-hidden border border-white/50 max-w-xl animate-hero-up-delay"
          >
            <div className="flex-1 px-5 py-4 flex flex-col justify-center">
              <div className="flex items-center justify-between text-[11px] text-forest-600/75 mb-1.5">
                <span>{t.heroSearchLabelLeft}</span>
                <span>{t.heroSearchLabelRight}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Search className="h-5 w-5 text-forest-700 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.heroSearchPlaceholder}
                  className="w-full bg-transparent text-forest-950 placeholder:text-forest-600/55 text-base font-medium focus:outline-none"
                />
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-center relative w-[1px] border-l-2 border-dashed border-canvas-300 my-3 ticket-divider" />

            <div className="sm:w-44 px-4 py-3 sm:py-4 bg-canvas-50/90 flex sm:flex-col items-center justify-between gap-2.5 border-t sm:border-t-0 border-dashed border-canvas-300">
              <div className="hidden sm:block w-full h-7 barcode-strip opacity-70 rounded-sm" />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm transition-all active:scale-95 shadow-sm"
              >
                <span>{t.heroSearchBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Dotted Popular Route / Trend Strip */}
          <div className="mt-6">
            <p className="text-[11px] font-medium text-gold-300/90 mb-2.5">{t.heroPopular}</p>
            <div className="flex flex-wrap items-center gap-y-2 text-sm text-canvas-100/90">
              {POPULAR_ROUTES.map((item, idx) => (
                <React.Fragment key={item.category}>
                  <button
                    onClick={() => onSelectCategory(item.category)}
                    className="inline-flex items-center gap-1.5 hover:text-gold-300 transition-colors"
                  >
                    <span
                      className={`h-2 w-2 rounded-full border ${
                        idx === POPULAR_ROUTES.length - 1
                          ? 'bg-crimson-500 border-crimson-500'
                          : 'border-white/75'
                      }`}
                    />
                    <span className="font-medium">{isEn ? item.labelEn : item.label}</span>
                  </button>
                  {idx < POPULAR_ROUTES.length - 1 && (
                    <span className="mx-2.5 text-white/35 tracking-[0.2em] text-xs select-none">
                      ····
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Slider Dots Indicator */}
      {safeSlides.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {safeSlides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIdx ? 'w-7 bg-crimson-500' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

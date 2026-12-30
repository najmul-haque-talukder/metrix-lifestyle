import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MoveHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CategorySlug, HeroSlide, Product, ProductSize, RunwayLook, RunwayPin } from '../types';
import { SEED_RUNWAY_LOOKS } from '../data/seed';
import { formatTaka, toBnNumber } from '../utils/format';
import { Lang } from '../utils/i18n';

interface HeroSectionProps {
  lang: Lang;
  slides: HeroSlide[];
  runwayLooks?: RunwayLook[];
  products: Product[];
  overlayOpacity?: number;
  onSearch: (query: string) => void;
  onSelectCategory: (cat: CategorySlug | 'all') => void;
  onOpenProduct: (product: Product) => void;
  onAddSingleItem: (product: Product, size: ProductSize) => void;
  onAddCombo: (
    items: { product: Product; size: ProductSize }[],
    lookTitle: string,
    discountPercent: number
  ) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  runwayLooks,
  products,
  onSearch,
  onSelectCategory,
  onOpenProduct,
  onAddSingleItem,
  onAddCombo,
}) => {
  const isEn = lang === 'en';
  const activeLooks = useMemo(() => {
    const source = runwayLooks && runwayLooks.length > 0 ? runwayLooks : SEED_RUNWAY_LOOKS;
    const filtered = source.filter((l) => l.active !== false);
    return filtered.length > 0 ? filtered : source;
  }, [runwayLooks]);
  const count = activeLooks.length;

  // Continuous orbital phase for buttery-smooth 360° drag rotation
  const [phase, setPhase] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedLookIdx, setSelectedLookIdx] = useState<number | null>(null);
  const [hoveredPin, setHoveredPin] = useState<number | null>(null);
  const [openPickerPin, setOpenPickerPin] = useState<number | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, ProductSize>>({});
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [comboAddedId, setComboAddedId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [tickKey, setTickKey] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Refined floating cursor state ("drag" vs "view" over front character)
  const stageRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<{
    x: number;
    y: number;
    visible: boolean;
    mode: 'drag' | 'view';
  }>({ x: 0, y: 0, visible: false, mode: 'drag' });
  const dragStartRef = useRef<{
    x: number;
    startPhase: number;
    moved: boolean;
    clickedIdx: number | null;
  } | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const activeIdx = ((Math.round(phase) % count) + count) % count;
  const currentLook = activeLooks[activeIdx];
  const modalIdx = detailOpen && selectedLookIdx !== null ? selectedLookIdx % count : activeIdx;
  const modalLook = activeLooks[modalIdx];

  const resolvedItems = useMemo(() => {
    return modalLook.pins
      .map((p) => {
        const prod = products.find((x) => x.id === p.productId);
        return prod ? { ...p, product: prod } : null;
      })
      .filter((x): x is RunwayPin & { product: Product } => x !== null);
  }, [modalLook, products]);

  const subtotal = useMemo(
    () => resolvedItems.reduce((sum, it) => sum + it.product.price, 0),
    [resolvedItems]
  );
  const bundlePrice = Math.round(subtotal * (1 - modalLook.discountPercent / 100));
  const savings = Math.max(0, subtotal - bundlePrice);

  const openKitModal = (idx: number) => {
    setSelectedLookIdx(idx);
    setHoveredPin(null);
    setOpenPickerPin(null);
    setDetailOpen(true);
  };

  const animatePhaseTo = useCallback((target: number) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    const start = phaseRef.current;
    const dist = target - start;
    const duration = 680;
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + dist * eased;
      phaseRef.current = val;
      setPhase(val);
      if (p < 1) animFrameRef.current = requestAnimationFrame(step);
      else animFrameRef.current = null;
    };
    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  const goToIndex = useCallback(
    (targetIdx: number) => {
      const currMod = ((phaseRef.current % count) + count) % count;
      let delta = targetIdx - currMod;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      setHoveredPin(null);
      setOpenPickerPin(null);
      setTickKey((k) => k + 1);
      animatePhaseTo(Math.round(phaseRef.current + delta));
    },
    [animatePhaseTo, count]
  );

  // Autoplay pauses whenever dragging or viewing a character's detail modal
  useEffect(() => {
    if (!autoplay || isDragging || detailOpen) return;
    const timer = setInterval(() => {
      setTickKey((k) => k + 1);
      animatePhaseTo(Math.round(phaseRef.current) + 1);
    }, 5200);
    return () => clearInterval(timer);
  }, [autoplay, isDragging, detailOpen, animatePhaseTo]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Lock body scroll while full look detail modal is open
  useEffect(() => {
    if (!detailOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [detailOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailOpen) setDetailOpen(false);
      if (e.key === 'ArrowRight' && document.activeElement?.tagName !== 'INPUT') {
        goToIndex((activeIdx + 1) % count);
      }
      if (e.key === 'ArrowLeft' && document.activeElement?.tagName !== 'INPUT') {
        goToIndex((activeIdx - 1 + count) % count);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailOpen, activeIdx, count, goToIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-rw-interactive="true"]')) return;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const modelEl = target.closest('[data-rw-idx]') as HTMLElement | null;
    const clickedIdx = modelEl ? Number(modelEl.getAttribute('data-rw-idx')) : null;
    dragStartRef.current = {
      x: e.clientX,
      startPhase: phaseRef.current,
      moved: false,
      clickedIdx: Number.isFinite(clickedIdx) ? clickedIdx : null,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const target = e.target as HTMLElement;
      const overFront = Boolean(target.closest('[data-rw-front="true"]'));
      setCursor({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
        mode: overFront && !dragStartRef.current?.moved ? 'view' : 'drag',
      });
    }
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) {
      dragStartRef.current.moved = true;
      if (stageRef.current && !stageRef.current.hasPointerCapture(e.pointerId)) {
        try {
          stageRef.current.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    }
    const sensitivity = Math.max(200, (stageRef.current?.clientWidth || 1000) * 0.22);
    const nextPhase = dragStartRef.current.startPhase - dx / sensitivity;
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const { moved, clickedIdx } = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);
    try {
      if (stageRef.current?.hasPointerCapture(e.pointerId)) {
        stageRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (moved) {
      const snapped = Math.round(phaseRef.current);
      setTickKey((k) => k + 1);
      animatePhaseTo(snapped);
    } else if (clickedIdx !== null) {
      if (clickedIdx === activeIdx) {
        openKitModal(clickedIdx);
      } else {
        goToIndex(clickedIdx);
      }
    }
  };

  const getSelectedSize = (prod: Product): ProductSize => {
    if (selectedSizes[prod.id]) return selectedSizes[prod.id];
    if (prod.sizes.includes('L')) return 'L';
    return prod.sizes[0] || 'M';
  };

  const handleConfirmSingle = (prod: Product, pin: number) => {
    onAddSingleItem(prod, getSelectedSize(prod));
    const key = `${modalLook.id}-${pin}`;
    setJustAddedKey(key);
    setOpenPickerPin(null);
    setTimeout(() => setJustAddedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleAddFullCombo = () => {
    if (!resolvedItems.length) return;
    onAddCombo(
      resolvedItems.map((it) => ({ product: it.product, size: getSelectedSize(it.product) })),
      isEn ? modalLook.titleEn : modalLook.title,
      modalLook.discountPercent
    );
    setComboAddedId(modalLook.id);
    setTimeout(() => setComboAddedId((prev) => (prev === modalLook.id ? null : prev)), 2400);
  };

  const fmtNum = (n: string | number) => (isEn ? String(n) : toBnNumber(n));

  return (
    <section
      className="relative w-full bg-white text-forest-950 overflow-x-clip border-b border-canvas-200 select-none"
      aria-label={isEn ? 'Interactive 360 Runway Hero' : 'ইন্টারেক্টিভ ৩৬০° রানওয়ে হিরো'}
    >
      {/* Top Minimalist Bar — Aligned strictly with site max-w-7xl layout margin */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-[40px] lg:text-[46px] font-bold text-forest-950 leading-[1.1] tracking-normal">
            {isEn ? 'Explore the Look.' : 'পছন্দের লুক ঘোরান'}
            <span className="text-crimson-500">.</span>
          </h1>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            {isEn
              ? 'Drag to rotate in 360°. Click any character to reveal the full kit.'
              : 'ডানে-বামে ড্র্যাগ করে ঘোরান — যেকোনো মডেলে ক্লিক করলেই পুরো কিট ও দাম দেখতে পাবেন।'}
          </p>
        </div>

        <div className="flex items-center gap-2" data-rw-interactive="true">
          {searchOpen ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearch(query.trim());
              }}
              className="flex items-center bg-white rounded-full pl-3.5 pr-1.5 h-9 border border-canvas-300 shadow-sm"
            >
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isEn ? 'Search styles...' : 'পোশাক খুঁজুন...'}
                className="w-36 sm:w-48 text-xs sm:text-sm text-forest-950 bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="h-6 px-3 rounded-full bg-forest-950 text-gold-300 text-xs font-bold"
              >
                {isEn ? 'Go' : 'খুঁজুন'}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-1 h-6 w-6 rounded-full text-forest-600 hover:bg-canvas-100 flex items-center justify-center"
                aria-label="Close search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="group h-10 px-4 rounded-full bg-white/90 hover:bg-white border border-forest-950/12 hover:border-forest-950/30 text-forest-900 text-xs font-display font-semibold inline-flex items-center gap-2 shadow-[0_4px_14px_rgba(13,31,27,0.06)] hover:shadow-[0_8px_22px_rgba(13,31,27,0.12)] transition-all duration-200 active:scale-95"
            >
              <Search className="h-3.5 w-3.5 text-forest-700 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">{isEn ? 'Search' : 'খুঁজুন'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectCategory(currentLook.category)}
            className="group h-10 pl-4 pr-1.5 rounded-full bg-gradient-to-r from-forest-950 to-forest-900 hover:from-crimson-600 hover:to-crimson-500 text-white text-xs font-display font-bold inline-flex items-center gap-2.5 shadow-[0_10px_24px_-8px_rgba(13,31,27,0.45)] hover:shadow-[0_12px_28px_-8px_rgba(184,55,55,0.45)] transition-all duration-300 active:scale-95"
          >
            <span>{isEn ? 'Shop All' : 'সব কালেকশন'}</span>
            <span className="h-7 w-7 rounded-full bg-gold-400 text-forest-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>

      {/* ================= FULL-WIDTH PURE 360° CHARACTER RUNWAY STAGE (NO SIDE CLIPPING) ================= */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseLeave={() => setCursor((c) => ({ ...c, visible: false }))}
        className={`relative w-full h-[395px] sm:h-[520px] lg:h-[620px] flex items-center justify-center overflow-x-clip touch-pan-y ${isDragging ? 'cursor-grabbing' : 'cursor-pointer lg:cursor-none'
          }`}
      >
        {/* Ultra-Subtle Studio Floor Horizon Shadow */}
        <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 w-[82%] max-w-6xl h-20 rounded-full bg-forest-950/[0.04] blur-3xl" />

        {/* Sleek Glassmorphic Floating Cursor (Morphs between DRAG ⇆ and VIEW →!) */}
        {cursor.visible && (
          <div
            style={{ left: cursor.x, top: cursor.y }}
            className={`pointer-events-none hidden lg:flex absolute -translate-x-1/2 -translate-y-1/2 z-50 items-center justify-center gap-1.5 rounded-full backdrop-blur-md shadow-[0_12px_32px_rgba(13,31,27,0.16)] transition-all duration-150 ${isDragging
                ? 'h-12 px-4 bg-forest-950/92 text-gold-300 border border-gold-400/40 scale-95'
                : cursor.mode === 'view'
                  ? 'h-12 px-5 bg-forest-950 text-white border border-forest-950 scale-105'
                  : 'h-11 px-4 bg-white/85 text-forest-950 border border-forest-950/15 scale-100'
              }`}
          >
            {cursor.mode === 'view' && !isDragging ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                <span className="text-[11px] font-display font-bold tracking-[0.14em] uppercase">
                  {isEn ? 'View Kit' : 'কিট দেখুন'}
                </span>
              </>
            ) : (
              <>
                <MoveHorizontal className="h-3.5 w-3.5 opacity-80" />
                <span className="text-[11px] font-display font-bold tracking-[0.16em] uppercase">
                  {isEn ? 'Drag' : 'ঘোরান'}
                </span>
              </>
            )}
          </div>
        )}

        {/* Monumental Borderless Full-Body Characters Orbiting in 3D */}
        {activeLooks.map((look, idx) => {
          let diff = (idx - phase) % count;
          if (diff > count / 2) diff -= count;
          if (diff < -count / 2) diff += count;
          const angle = (diff / count) * Math.PI * 2;

          const sinA = Math.sin(angle);
          const cosA = Math.cos(angle);
          const depth = (cosA + 1) / 2;

          const xSpread = sinA * (isMobile ? 74 : 34);
          const yOffset = (1 - depth) * (isMobile ? -14 : -28);
          const scale = isMobile ? 0.42 + depth * 0.58 : 0.4 + depth * 0.6;
          const opacity = isMobile
            ? depth > 0.72
              ? 0.25 + Math.pow(depth, 1.4) * 0.75
              : 0.08
            : 0.16 + Math.pow(depth, 1.35) * 0.84;
          // Skip heavy GPU blur on mobile for silky 60fps swipe performance
          const blurPx = isMobile || depth > 0.94 ? 0 : (1 - depth) * 5.8;
          const zIndex = Math.round(depth * 40);
          const isFront = idx === activeIdx && Math.abs(diff) < 0.35;

          return (
            <div
              key={look.id}
              data-rw-idx={idx}
              data-rw-front={isFront ? 'true' : undefined}
              style={{
                left: `calc(50% + ${xSpread}%)`,
                transform: `translate(-50%, ${yOffset}px) scale(${scale})`,
                opacity,
                filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                zIndex,
              }}
              className="absolute bottom-8 sm:bottom-8 origin-bottom h-[325px] sm:h-[465px] lg:h-[560px] w-[220px] sm:w-[315px] lg:w-[390px] will-change-transform flex flex-col items-center justify-end cursor-pointer"
            >
              <img
                src={look.image}
                alt={isEn ? look.titleEn : look.title}
                draggable={false}
                loading={isFront ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={isFront ? 'high' : 'auto'}
                className={`h-full w-full object-contain object-bottom pointer-events-none select-none transition-transform duration-300 ${isFront ? 'hover:scale-[1.015]' : ''
                  }`}
              />
              {/* Soft Contact Shadow Right Under Feet */}
              <div
                className={`-mt-3 h-4 rounded-full bg-forest-950/25 blur-lg pointer-events-none ${isFront ? 'w-[54%] opacity-75' : 'w-[44%] opacity-40'
                  }`}
              />
            </div>
          );
        })}

        {/* Mobile Floating CTA Pill */}
        <button
          type="button"
          data-rw-interactive="true"
          onClick={() => openKitModal(activeIdx)}
          className="lg:hidden group absolute bottom-3 left-1/2 -translate-x-1/2 z-40 h-11 pl-4 pr-1.5 rounded-full bg-forest-950/95 backdrop-blur-md text-white font-display font-bold text-xs inline-flex items-center gap-2.5 shadow-[0_14px_30px_-8px_rgba(13,31,27,0.55)] border border-white/10 active:scale-95 transition-transform"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold-300" />
          <span>{isEn ? 'View Full Kit' : 'পুরো কিট দেখুন'}</span>
          <span className="h-8 w-8 rounded-full bg-gold-400 text-forest-950 flex items-center justify-center">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      {/* ================= LUXURY FLOATING CAPSULE CONTROL DOCK ================= */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 pb-7 pt-2 space-y-3">
        <div className="flex items-center justify-between px-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas-100 border border-canvas-200 text-xs">
            <span className="font-display font-bold text-forest-950 tabular-nums">
              {fmtNum(String(activeIdx + 1).padStart(2, '0'))}
            </span>
            <span className="text-forest-600/40">/</span>
            <span className="font-display text-forest-600 tabular-nums">
              {fmtNum(String(count).padStart(2, '0'))}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-crimson-500 mx-0.5 shrink-0" />
            <span className="font-display font-bold text-forest-900 truncate max-w-[180px] sm:max-w-none">
              {isEn ? currentLook.titleEn : currentLook.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openKitModal(activeIdx)}
            className="hidden sm:inline-flex group items-center gap-2 h-8 pl-3.5 pr-1.5 rounded-full bg-crimson-500/10 hover:bg-crimson-500 text-crimson-600 hover:text-white text-xs font-display font-bold transition-all duration-200 active:scale-95"
          >
            <span>{isEn ? 'Open full kit' : 'বিস্তারিত কিট দেখুন'}</span>
            <span className="h-5 w-5 rounded-full bg-crimson-500 group-hover:bg-white text-white group-hover:text-crimson-600 flex items-center justify-center transition-colors">
              <ArrowRight className="h-3 w-3" />
            </span>
          </button>
        </div>

        {/* Frosted Capsule Dock */}
        <div className="flex items-center gap-2 sm:gap-3.5 p-2 rounded-full bg-white/90 backdrop-blur-xl border border-forest-950/10 shadow-[0_14px_38px_-14px_rgba(13,31,27,0.18)]">
          <button
            type="button"
            onClick={() => goToIndex((activeIdx - 1 + count) % count)}
            aria-label="Previous look"
            className="h-10 w-10 rounded-full bg-canvas-100 hover:bg-forest-950 text-forest-900 hover:text-gold-300 border border-canvas-200 hover:border-forest-950 flex items-center justify-center transition-all duration-200 active:scale-90 shrink-0 shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex-1 flex items-center gap-1.5 sm:gap-2 px-1">
            {activeLooks.map((look, idx) => {
              const isCurr = idx === activeIdx;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  aria-label={`Look ${idx + 1}: ${isEn ? look.titleEn : look.title}`}
                  className={`group py-2 focus:outline-none transition-all duration-300 ${isCurr ? 'flex-[2.4]' : 'flex-1'
                    }`}
                >
                  <div className="h-[3px] w-full rounded-full bg-canvas-200 overflow-hidden">
                    {isCurr ? (
                      <div
                        key={`${look.id}-${tickKey}-${autoplay}`}
                        className={`h-full bg-gradient-to-r from-forest-950 via-forest-800 to-crimson-500 rounded-full ${autoplay && !isDragging && !detailOpen ? 'rw-tick-fill' : 'w-full'
                          }`}
                      />
                    ) : (
                      <div className="h-full w-0 group-hover:w-full bg-forest-950/35 transition-all duration-300 rounded-full" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAutoplay((p) => !p)}
            aria-label={autoplay ? 'Pause autoplay' : 'Play autoplay'}
            className="h-10 w-10 rounded-full bg-canvas-100 hover:bg-gold-400 text-forest-900 hover:text-forest-950 border border-canvas-200 hover:border-gold-400 flex items-center justify-center transition-all duration-200 active:scale-90 shrink-0 shadow-sm"
          >
            {autoplay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => goToIndex((activeIdx + 1) % count)}
            aria-label="Next look"
            className="h-10 w-10 rounded-full bg-forest-950 hover:bg-crimson-500 text-gold-300 hover:text-white flex items-center justify-center transition-all duration-200 active:scale-90 shrink-0 shadow-md"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ================= FLAGSHIP FULL LOOK DETAIL SHOWCASE MODAL ================= */}
      {detailOpen && (
        <div
          className="fixed inset-0 z-50 bg-forest-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in"
          onClick={() => setDetailOpen(false)}
        >
          <div
            className="relative w-full max-w-[1140px] max-h-[92vh] bg-white rounded-[26px] sm:rounded-[30px] shadow-[0_40px_110px_rgba(0,0,0,0.5)] overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(380px,0.92fr)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* LEFT: Studio Spotlight Stage + Watermark Number + Bottom Mini-Kit Dock */}
            <div className="relative bg-gradient-to-b from-[#f3f5f1] via-[#fafbf9] to-[#ecefe9] flex flex-col justify-between p-5 sm:p-7 min-h-[390px] sm:min-h-[500px] lg:min-h-[640px] overflow-hidden">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_62%)]" />

              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-10 left-1/2 -translate-x-1/2 font-display font-bold text-[150px] sm:text-[210px] leading-none text-forest-950/[0.045] tracking-tight tabular-nums"
              >
                {fmtNum(String(modalIdx + 1).padStart(2, '0'))}
              </span>

              <div className="relative z-20 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-forest-950/10 text-forest-950 font-display font-bold text-xs tabular-nums shadow-sm">
                    {fmtNum(String(modalIdx + 1).padStart(2, '0'))} /{' '}
                    {fmtNum(String(count).padStart(2, '0'))}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-crimson-500 text-white font-display font-bold text-[11px] shadow-sm">
                    {isEn
                      ? `Save ${modalLook.discountPercent}%`
                      : `${toBnNumber(modalLook.discountPercent)}% কম্বো ছাড়`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="lg:hidden h-9 w-9 rounded-full bg-white/95 border border-forest-950/10 text-forest-950 flex items-center justify-center shadow-sm"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const prev = (modalIdx - 1 + count) % count;
                  setSelectedLookIdx(prev);
                  setHoveredPin(null);
                  setOpenPickerPin(null);
                  goToIndex(prev);
                }}
                aria-label="Previous look"
                className="absolute left-3 sm:left-5 top-[46%] -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/90 hover:bg-forest-950 text-forest-950 hover:text-gold-300 border border-forest-950/10 shadow-md flex items-center justify-center transition-all active:scale-90"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (modalIdx + 1) % count;
                  setSelectedLookIdx(next);
                  setHoveredPin(null);
                  setOpenPickerPin(null);
                  goToIndex(next);
                }}
                aria-label="Next look"
                className="absolute right-3 sm:right-5 top-[46%] -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-white/90 hover:bg-forest-950 text-forest-950 hover:text-gold-300 border border-forest-950/10 shadow-md flex items-center justify-center transition-all active:scale-90"
              >
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="relative z-10 flex-1 flex flex-col items-center justify-end my-2">
                <div className="relative h-[285px] sm:h-[385px] lg:h-[470px] w-full max-w-[390px] flex items-end justify-center">
                  <img
                    key={modalLook.id}
                    src={modalLook.image}
                    alt={isEn ? modalLook.titleEn : modalLook.title}
                    className="h-full w-full object-contain object-bottom animate-hero-up drop-shadow-[0_18px_28px_rgba(13,31,27,0.12)]"
                  />

                  {resolvedItems.map((it) => {
                    const pinActive = hoveredPin === it.pin || openPickerPin === it.pin;
                    return (
                      <button
                        key={it.pin}
                        type="button"
                        onMouseEnter={() => setHoveredPin(it.pin)}
                        onMouseLeave={() => setHoveredPin(null)}
                        onClick={() =>
                          setOpenPickerPin((prev) => (prev === it.pin ? null : it.pin))
                        }
                        style={{ left: `${it.left}%`, top: `${it.top}%` }}
                        aria-label={`${it.pin}: ${it.product.name}`}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 h-6 w-6 rounded-full font-display font-bold text-[11px] tabular-nums flex items-center justify-center transition-all duration-200 ${pinActive ? 'bg-forest-950 text-gold-300 scale-120 shadow-lg ring-2 ring-gold-400' : 'bg-white text-forest-950 shadow-md ring-1 ring-forest-950/20 hover:bg-forest-950 hover:text-white hover:scale-110'}`}
                      >
                        {fmtNum(it.pin)}
                        <span
                          className={`pointer-events-none hidden sm:flex items-center gap-1.5 whitespace-nowrap absolute left-8 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-forest-950/95 text-white text-[10px] font-medium shadow-xl transition-all ${pinActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'}`}
                        >
                          <span className="max-w-[140px] truncate">{it.product.name}</span>
                          <span className="text-gold-300 font-bold tabular-nums">
                            {formatTaka(it.product.price, lang)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="-mt-2.5 h-3.5 w-[50%] rounded-full bg-forest-950/20 blur-lg pointer-events-none" />
              </div>

              <div className="relative z-20 flex justify-center pt-2">
                <div className="inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-white/85 backdrop-blur-xl border border-forest-950/10 shadow-[0_10px_28px_-10px_rgba(13,31,27,0.18)] overflow-x-auto no-scrollbar max-w-full">
                  {activeLooks.map((lk, idx) => {
                    const isSel = idx === modalIdx;
                    return (
                      <button
                        key={lk.id}
                        type="button"
                        onClick={() => {
                          setSelectedLookIdx(idx);
                          setHoveredPin(null);
                          setOpenPickerPin(null);
                          goToIndex(idx);
                        }}
                        aria-label={isEn ? lk.titleEn : lk.title}
                        className={`relative h-12 w-11 sm:h-14 sm:w-12 rounded-xl p-1 shrink-0 transition-all duration-200 ${isSel ? 'bg-forest-950 shadow-md scale-105' : 'bg-canvas-100/90 hover:bg-canvas-200/80 opacity-75 hover:opacity-100'}`}
                      >
                        <img
                          src={lk.image}
                          alt={isEn ? lk.titleEn : lk.title}
                          className="h-full w-full object-contain object-bottom"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Clean Airy Kit Breakdown & Checkout Panel */}
            <div className="bg-white border-t lg:border-t-0 lg:border-l border-canvas-200 flex flex-col lg:max-h-[92vh]">
              <div className="px-6 sm:px-7 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-canvas-100">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-crimson-600 uppercase tracking-wider">
                    <Sparkles className="h-3 w-3" />
                    {isEn ? 'Complete Kit Breakdown' : 'এই লুকের সম্পূর্ণ কিট'}
                  </span>
                  <h2 className="font-display text-2xl sm:text-[26px] font-bold text-forest-950 leading-tight mt-1">
                    {isEn ? modalLook.titleEn : modalLook.title}
                  </h2>
                  <p className="text-xs text-forest-600 mt-1">
                    {isEn
                      ? `${resolvedItems.length} styled pieces included · tap a card or + to pick size`
                      : `${toBnNumber(resolvedItems.length)}টি প্রিমিয়াম আইটেম · আলাদা নিতে + চাপুন`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="hidden lg:flex h-9 w-9 rounded-full bg-canvas-100 hover:bg-forest-950 text-forest-700 hover:text-gold-300 items-center justify-center shrink-0 transition-colors"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4 space-y-3 no-scrollbar">
                {resolvedItems.map((it) => {
                  const prod = it.product;
                  const isHighlighted = hoveredPin === it.pin || openPickerPin === it.pin;
                  const isPickerOpen = openPickerPin === it.pin;
                  const isJustAdded = justAddedKey === `${modalLook.id}-${it.pin}`;
                  const currSize = getSelectedSize(prod);

                  return (
                    <div
                      key={prod.id}
                      onMouseEnter={() => setHoveredPin(it.pin)}
                      onMouseLeave={() => setHoveredPin(null)}
                      className={`rounded-2xl p-3 border transition-all duration-200 ${isHighlighted ? 'bg-white border-forest-950/30 shadow-[0_8px_24px_-10px_rgba(13,31,27,0.16)]' : 'bg-[#f8f9f7] border-canvas-200/80 hover:border-canvas-300'}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDetailOpen(false);
                            onOpenProduct(prod);
                          }}
                          className="relative h-[86px] w-[72px] rounded-xl overflow-hidden bg-white border border-canvas-200/80 shrink-0 group"
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span
                            className={`absolute top-1.5 left-1.5 h-5 w-5 rounded-md text-[10px] font-display font-bold tabular-nums flex items-center justify-center shadow-sm ${isHighlighted ? 'bg-gold-400 text-forest-950' : 'bg-forest-950/90 text-white'}`}
                          >
                            {fmtNum(it.pin)}
                          </span>
                        </button>

                        <div className="flex-1 min-w-0">
                          <span className="inline-block text-[10px] font-bold text-forest-600/85 uppercase tracking-wider">
                            {prod.badge || prod.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setDetailOpen(false);
                              onOpenProduct(prod);
                            }}
                            className="block font-display font-bold text-[15px] text-forest-950 hover:text-crimson-600 text-left line-clamp-1 mt-0.5 transition-colors"
                          >
                            {prod.name}
                          </button>
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <span className="font-display text-sm font-bold text-forest-950 tabular-nums">
                              {formatTaka(prod.price, lang)}
                            </span>
                            {prod.comparePrice && (
                              <s className="text-[11px] text-forest-600/55 tabular-nums">
                                {formatTaka(prod.comparePrice, lang)}
                              </s>
                            )}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-canvas-200 text-forest-700">
                              {currSize}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenPickerPin((prev) => (prev === it.pin ? null : it.pin))
                          }
                          aria-label={`Select size for ${prod.name}`}
                          className={`h-10 w-10 rounded-full border flex items-center justify-center transition-all duration-200 active:scale-90 shrink-0 shadow-sm ${isJustAdded ? 'bg-emerald-600 border-emerald-600 text-white' : isPickerOpen ? 'bg-forest-950 border-forest-950 text-gold-300' : 'bg-white border-forest-950/15 hover:bg-forest-950 hover:text-gold-300 hover:border-forest-950 text-forest-950'}`}
                        >
                          {isJustAdded ? (
                            <Check className="h-4 w-4" />
                          ) : isPickerOpen ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {isPickerOpen && (
                        <div className="mt-3 pt-3 border-t border-canvas-200 space-y-2.5 animate-megamenu">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-forest-700">
                              {isEn ? 'Choose Size' : 'সাইজ নির্বাচন করুন'}
                            </span>
                            <strong className="text-forest-950">{currSize}</strong>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {prod.sizes.map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() =>
                                  setSelectedSizes((prev) => ({ ...prev, [prod.id]: sz }))
                                }
                                className={`h-8 min-w-[40px] px-3 rounded-full text-xs font-bold border transition-all ${currSize === sz ? 'bg-forest-950 border-forest-950 text-gold-300 shadow-sm' : 'bg-white border-canvas-300 text-forest-900 hover:border-forest-950'}`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleConfirmSingle(prod, it.pin)}
                            className="w-full h-9 rounded-full bg-forest-950 hover:bg-crimson-500 text-white font-display font-bold text-xs transition-colors"
                          >
                            {isEn
                              ? `Add Single Piece — ${formatTaka(prod.price, lang)}`
                              : `শুধু এটি কার্টে যোগ করুন — ${formatTaka(prod.price, lang)}`}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="p-5 sm:px-7 sm:py-5 border-t border-canvas-200 bg-gradient-to-b from-canvas-50/70 to-canvas-100/90 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-sm text-forest-950">
                      {isEn ? 'Complete Combo Total' : 'পুরো কম্বো প্যাকেজ মূল্য'}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                      {isEn
                        ? `You save ${formatTaka(savings, lang)} (${modalLook.discountPercent}%)`
                        : `${formatTaka(savings, lang)} সাশ্রয় (${toBnNumber(modalLook.discountPercent)}% ছাড়)`}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <s className="block text-xs text-forest-600/60 tabular-nums">
                      {formatTaka(subtotal, lang)}
                    </s>
                    <strong className="font-display text-2xl font-bold text-forest-950 tabular-nums leading-none">
                      {formatTaka(bundlePrice, lang)}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddFullCombo}
                  className={`group w-full py-2 pl-5 pr-2 rounded-full font-display font-bold text-sm inline-flex items-center justify-between gap-2 transition-all duration-300 active:scale-[0.98] shadow-[0_14px_34px_-10px_rgba(13,31,27,0.5)] ${comboAddedId === modalLook.id ? 'bg-emerald-700 text-white' : 'bg-gradient-to-r from-forest-950 via-forest-900 to-forest-950 hover:from-crimson-600 hover:to-crimson-500 text-white'}`}
                >
                  {comboAddedId === modalLook.id ? (
                    <span className="flex-1 inline-flex items-center justify-center gap-2 py-1.5">
                      <Check className="h-4 w-4" />
                      <span>
                        {isEn ? 'Full Kit Added to Cart!' : 'পুরো কম্বো কার্টে যোগ হয়েছে!'}
                      </span>
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                        <span>
                          {isEn ? 'Add Full Kit to Cart' : 'পুরো কম্বো কার্টে যোগ করুন'}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-gold-400 text-forest-950 font-bold text-xs tabular-nums">
                        <span>{formatTaka(bundlePrice, lang)}</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

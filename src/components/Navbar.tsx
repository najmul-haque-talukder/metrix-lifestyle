import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Search,
  ShoppingBag,
  Shirt,
  Sparkles,
  Flame,
  Tag,
  Ruler,
  PackageSearch,
  MapPin,
  ShieldCheck,
  Layers,
  Scissors,
  Wind,
  Watch,
  BookOpen,
  Calendar,
  Menu,
  X,
  User,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CategorySlug, NavItemConfig, User as UserType, ViewMode } from '../types';
import { getDateString, toBnNumber } from '../utils/format';
import { Lang, TRANSLATIONS } from '../utils/i18n';

interface MegaItem {
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  category?: CategorySlug | 'all';
  action?: 'size' | 'track' | 'admin' | 'scroll-drops' | 'scroll-lookbook' | 'scroll-guides';
}

interface MegaColumn {
  heading: string;
  items: MegaItem[];
}

interface MegaSpotlight {
  eyebrow: string;
  badgeText: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  category?: CategorySlug | 'all';
}

interface MegaMenuConfig {
  key: string;
  label: string;
  columns: MegaColumn[];
  spotlight: MegaSpotlight;
}

const MEGA_MENUS: MegaMenuConfig[] = [
  {
    key: 'mens',
    label: 'পুরুষদের',
    columns: [
      {
        heading: 'টপস ও এসেনশিয়াল',
        items: [
          {
            title: 'প্রিমিয়াম পোলো',
            subtitle: '২২০ GSM কটন পিক নিট পোলো',
            icon: Shirt,
            category: 'polo',
          },
          {
            title: 'ওভারসাইজ টি-শার্ট',
            subtitle: 'ড্রপ-শোল্ডার হেভিওয়েট জার্সি',
            icon: Flame,
            category: 'tshirt',
          },
          {
            title: 'ক্যাজুয়াল শার্ট',
            subtitle: 'কিউবান কলার ও ওয়াশড লিনেন',
            icon: Wind,
            category: 'shirt',
          },
        ],
      },
      {
        heading: 'উৎসব ও শীতকালীন',
        items: [
          {
            title: 'পাঞ্জাবি ও কুর্তা',
            subtitle: 'আর্টিজান কটন-লিনেন কালেকশন',
            icon: Sparkles,
            category: 'panjabi',
          },
          {
            title: 'হুডি ও উইন্টার',
            subtitle: '৩৪০ GSM সফট ব্রাশড ফ্লিস',
            icon: Layers,
            category: 'hoodie',
          },
          {
            title: 'ওভারশার্ট লেয়ারিং',
            subtitle: 'টেক্সচার্ড জ্যাকেট ওভারশার্ট',
            icon: Scissors,
            category: 'shirt',
          },
        ],
      },
      {
        heading: 'বটমস ও সহায়তা',
        items: [
          {
            title: 'ডেনিম ও ট্রাউজার',
            subtitle: 'রিল্যাক্সড স্ট্রেচ এভরিডে ফিট',
            icon: Tag,
            category: 'denim',
          },
          {
            title: 'সাইজ গাইড',
            subtitle: 'নিখুঁত ফিট মাপার সহজ চার্ট',
            icon: Ruler,
            action: 'size',
          },
          {
            title: 'অর্ডার ট্র্যাক করুন',
            subtitle: 'লাইভ ডেলিভারি স্ট্যাটাস দেখুন',
            icon: PackageSearch,
            action: 'track',
          },
        ],
      },
    ],
    spotlight: {
      eyebrow: 'আজকের ফিচার্ড ড্রপ',
      badgeText: '২২%',
      title: 'পাইন গ্রিন সিরিজ',
      subtitle: 'নতুন শীতকালীন এডিট',
      description: 'ব্রিদেবল কটন পিক ও ৩৪০ জিএসএম ফ্লিস—দৈনন্দিন স্টাইল ও আরামের নিখুঁত মেলবন্ধন।',
      ctaLabel: 'কালেকশনটি দেখুন',
      category: 'polo',
    },
  },
  {
    key: 'womens',
    label: 'নারীদের',
    columns: [
      {
        heading: 'কনটেম্পোরারি এডিট',
        items: [
          {
            title: 'কো-অর্ড সেট',
            subtitle: 'এমেরাল্ড ও ক্রিম লিনেন টিউনিক',
            icon: Sparkles,
            category: 'women',
          },
          {
            title: 'ওভারসাইজ টি-শার্ট',
            subtitle: 'রিল্যাক্সড ইউনিজেক্স ড্রপ ফিট',
            icon: Shirt,
            category: 'tshirt',
          },
          {
            title: 'এক্সেসরিজ',
            subtitle: 'মিনিমাল টোট ও এসেনশিয়াল',
            icon: Watch,
            category: 'accessories',
          },
        ],
      },
      {
        heading: 'সিজনাল পিকস',
        items: [
          {
            title: 'উইন্টার হুডি',
            subtitle: 'হালকা শীতে আরামদায়ক ফ্লিস',
            icon: Layers,
            category: 'hoodie',
          },
          {
            title: 'লিনেন শার্ট',
            subtitle: 'গরমে ব্রেথেবল ওয়াশড ফ্যাব্রিক',
            icon: Wind,
            category: 'shirt',
          },
        ],
      },
      {
        heading: 'কেনাকাটার সহায়তা',
        items: [
          {
            title: 'সাইজ চার্ট',
            subtitle: 'সঠিক মাপ নিশ্চিত করে নিন',
            icon: Ruler,
            action: 'size',
          },
          {
            title: 'লুকবুক স্টোরি',
            subtitle: 'নতুন স্টাইলিং আইডিয়া পড়ুন',
            icon: BookOpen,
            action: 'scroll-lookbook',
          },
        ],
      },
    ],
    spotlight: {
      eyebrow: 'এক্সক্লুসিভ এডিট',
      badgeText: 'নতুন',
      title: 'এমেরাল্ড কো-অর্ড',
      subtitle: 'সীমিত সংস্করণ ২০২৬',
      description: 'অফিস থেকে বিকেলের আড্ডা—নরম স্লাব কটন ও লিনেনের মার্জিত উপস্থিতি।',
      ctaLabel: 'এখনই দেখুন',
      category: 'women',
    },
  },
  {
    key: 'toolbox',
    label: 'টুলবক্স',
    columns: [
      {
        heading: 'শপিং গাইড',
        items: [
          {
            title: 'সাইজ গাইড ও ফিট ফাইন্ডার',
            subtitle: 'বুক ও দৈর্ঘ্য অনুযায়ী সঠিক সাইজ',
            icon: Ruler,
            action: 'size',
          },
          {
            title: 'স্টাইল ও ফ্যাব্রিক গাইড',
            subtitle: 'GSM ও কাপড়ের যত্নের নিয়মাবলী',
            icon: BookOpen,
            action: 'scroll-guides',
          },
          {
            title: 'লুকবুক আর্কাইভ',
            subtitle: 'সিজনাল ফটো স্টোরি ও অনুপ্রেরণা',
            icon: Sparkles,
            action: 'scroll-lookbook',
          },
        ],
      },
      {
        heading: 'অর্ডার ও ডেলিভারি',
        items: [
          {
            title: 'অর্ডার ট্র্যাকিং',
            subtitle: 'অর্ডার আইডি দিয়ে লাইভ অবস্থা দেখুন',
            icon: PackageSearch,
            action: 'track',
          },
          {
            title: 'আসন্ন ড্রপ ও ইভেন্ট',
            subtitle: 'নতুন রিলিজ ও পপ-আপের তারিখ',
            icon: Calendar,
            action: 'scroll-drops',
          },
          {
            title: 'সব কালেকশন ব্রাউজ',
            subtitle: 'ফিল্টারসহ সম্পূর্ণ ক্যাটালগ',
            icon: Tag,
            category: 'all',
          },
        ],
      },
      {
        heading: 'স্টোর ও পরিচালনা',
        items: [
          {
            title: 'স্টোর ও পপ-আপ লোকেশন',
            subtitle: 'ধানমন্ডি ও বনানী এক্সপেরিয়েন্স',
            icon: MapPin,
            action: 'scroll-drops',
          },
          {
            title: 'অ্যাডমিন ড্যাশবোর্ড',
            subtitle: 'পণ্য, অর্ডার ও স্টক পরিচালনা করুন',
            icon: ShieldCheck,
            action: 'admin',
          },
        ],
      },
    ],
    spotlight: {
      eyebrow: 'আজকের অফার কোড',
      badgeText: '১০%',
      title: 'METRIX10',
      subtitle: 'ন্যূনতম ৳১,০০০ অর্ডারে ছাড়',
      description: 'চেকআউটে কোডটি ব্যবহার করুন এবং সারা বাংলাদেশে দ্রুত ডেলিভারি উপভোগ করুন।',
      ctaLabel: 'শপিং শুরু করুন',
      category: 'all',
    },
  },
];

interface NavbarProps {
  viewMode: ViewMode;
  cartCount: number;
  currentUser: UserType | null;
  lang: Lang;
  logoUrl?: string;
  navItems?: NavItemConfig[];
  onToggleLang: () => void;
  onNavigate: (view: ViewMode, category?: CategorySlug | 'all') => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenSizeGuide: () => void;
  onOpenTrackOrder: () => void;
  onOpenAuth: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  cartCount,
  currentUser,
  lang,
  logoUrl,
  navItems,
  onToggleLang,
  onNavigate,
  onOpenCart,
  onOpenSearch,
  onOpenSizeGuide,
  onOpenTrackOrder,
  onOpenAuth,
  onScrollToSection,
}) => {
  const t = TRANSLATIONS[lang];
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const currentMega = MEGA_MENUS.find((m) => m.key === activeMenu) || null;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleMegaAction = (item: MegaItem) => {
    setActiveMenu(null);
    setMobileOpen(false);
    if (item.category) {
      onNavigate('shop', item.category);
      return;
    }
    if (item.action === 'size') onOpenSizeGuide();
    else if (item.action === 'track') onOpenTrackOrder();
    else if (item.action === 'admin') onNavigate('admin');
    else if (item.action === 'scroll-drops') onScrollToSection('drops');
    else if (item.action === 'scroll-lookbook') onScrollToSection('lookbook');
    else if (item.action === 'scroll-guides') onScrollToSection('guides');
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full">
      {/* Top Dark Utility Bar (Inspired by Reference Screenshot) */}
      <div className="bg-forest-900 text-canvas-200/90 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3 truncate">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold-400 shrink-0" />
            <span className="truncate">{getDateString(lang)}</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <a
              href="https://maps.app.goo.gl/YTs7kVkEty1bNJjo8"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold-300 transition-colors"
            >
              {t.utilStore}
            </a>
            <button
              onClick={onOpenTrackOrder}
              className="hover:text-gold-300 transition-colors"
            >
              {t.utilTrack}
            </button>
            <button
              onClick={onOpenSizeGuide}
              className="hover:text-gold-300 transition-colors"
            >
              {t.utilSize}
            </button>
            <button
              onClick={() => (currentUser ? onNavigate('account') : onOpenAuth())}
              className="inline-flex items-center gap-1.5 text-gold-300 hover:text-gold-400 font-medium transition-colors"
            >
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="h-5 w-5 rounded-full object-cover border border-gold-300"
                />
              ) : (
                <User className="h-3.5 w-3.5" />
              )}
              <span>{currentUser ? currentUser.name : t.utilLogin}</span>
            </button>
            <button
              onClick={onToggleLang}
              className="ml-1 px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-gold-400 hover:text-forest-950 text-[11px] font-bold text-white transition-colors"
              title="Switch Language"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
          </div>
          <button
            onClick={onToggleLang}
            className="md:hidden px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-gold-300"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="relative bg-white/95 backdrop-blur-md border-b border-canvas-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] lg:h-[88px] lg:py-3 flex items-center justify-between gap-3">
          {/* Logo */}
          <button
            onClick={() => {
              setActiveMenu(null);
              onNavigate('storefront');
            }}
            className="shrink-0 focus:outline-none"
          >
            <BrandLogo variant="dark" customSrc={logoUrl} />
          </button>

          {/* Desktop Center Nav (Admin-controlled dynamic links!) */}
          <nav className="hidden lg:flex items-center gap-1">
            {(navItems && navItems.length > 0
              ? navItems.filter((n) => n.visible)
              : [
                  { id: 'nav-home', label: t.navHome, labelEn: 'Home', type: 'home' as const, target: 'storefront', visible: true },
                  { id: 'nav-shop', label: t.navCollection, labelEn: 'Collection', type: 'shop' as const, target: 'all', visible: true },
                  { id: 'nav-mens', label: t.navMens, labelEn: 'Men', type: 'mega' as const, target: 'mens', visible: true },
                  { id: 'nav-womens', label: t.navWomens, labelEn: 'Women', type: 'mega' as const, target: 'womens', visible: true },
                  { id: 'nav-toolbox', label: t.navToolbox, labelEn: 'Toolbox', type: 'mega' as const, target: 'toolbox', visible: true },
                  { id: 'nav-lookbook', label: t.navLookbook, labelEn: 'Lookbook', type: 'section' as const, target: 'lookbook', visible: true },
                  { id: 'nav-drops', label: t.navDrops, labelEn: 'Offers & Drops', type: 'section' as const, target: 'drops', visible: true },
                ]
            ).map((item) => {
              const displayLabel = lang === 'en' ? item.labelEn || item.label : item.label;
              if (item.type === 'mega') {
                const isOpen = activeMenu === item.target;
                return (
                  <button
                    key={item.id}
                    onMouseEnter={() => setActiveMenu(item.target)}
                    onClick={() => setActiveMenu(isOpen ? null : item.target)}
                    className={`relative px-3.5 py-2 text-[15px] font-medium inline-flex items-center gap-1 transition-colors ${
                      isOpen ? 'text-gold-600' : 'text-forest-700 hover:text-forest-950'
                    }`}
                  >
                    <span>{displayLabel}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-gold-500' : 'opacity-60'
                      }`}
                    />
                    {isOpen && (
                      <span className="absolute left-3 right-3 -bottom-[25px] h-[2.5px] bg-gold-500 rounded-full flex items-center justify-center">
                        <span className="h-2 w-2 rotate-45 bg-gold-500 border-2 border-white" />
                      </span>
                    )}
                  </button>
                );
              }
              if (item.type === 'url') {
                return (
                  <a
                    key={item.id}
                    href={item.target}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-[15px] font-medium text-forest-700 hover:text-forest-950 transition-colors"
                  >
                    {displayLabel}
                  </a>
                );
              }
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveMenu(null);
                    if (item.type === 'home') onNavigate('storefront');
                    else if (item.type === 'shop')
                      onNavigate('shop', (item.target || 'all') as CategorySlug | 'all');
                    else if (item.type === 'section') onScrollToSection(item.target);
                  }}
                  className={`relative px-3.5 py-2 text-[15px] font-medium transition-colors ${
                    (item.type === 'home' && viewMode === 'storefront' && !activeMenu) ||
                    (item.type === 'shop' && viewMode === 'shop' && !activeMenu)
                      ? item.type === 'shop'
                        ? 'text-gold-600'
                        : 'text-forest-900'
                      : 'text-forest-700 hover:text-forest-950'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Search + Signature Gold Pill Button */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setActiveMenu(null);
                onOpenSearch();
              }}
              aria-label={t.searchAria}
              className="h-10 w-10 rounded-full flex items-center justify-center text-forest-800 hover:bg-canvas-200/80 transition-colors"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              onClick={() => {
                setActiveMenu(null);
                onOpenCart();
              }}
              className="inline-flex items-center gap-2 px-4 sm:px-5 h-10 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-[15px] transition-all shadow-sm hover:shadow active:scale-95"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t.bag}</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-forest-900 text-gold-300 text-xs font-sans font-bold">
                {lang === 'en' ? cartCount : toBnNumber(cartCount)}
              </span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden h-10 w-10 rounded-full flex items-center justify-center text-forest-900 hover:bg-canvas-200 transition-colors"
              aria-label="মেনু"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* ============================================================
            FULL-WIDTH MEGA MENU (Modeled Directly on Reference Screenshot 2!)
            ============================================================ */}
        {currentMega && (
          <div
            onMouseLeave={() => setActiveMenu(null)}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white rounded-b-[28px] shadow-megamenu border-t border-canvas-200 animate-megamenu"
          >
            <div className="max-w-7xl mx-auto px-6 py-8">
              <div className="grid grid-cols-12 gap-8 items-stretch">
                {/* 3 Link Columns with Icon Tiles */}
                <div className="col-span-9 grid grid-cols-3 gap-7">
                  {currentMega.columns.map((col) => (
                    <div key={col.heading}>
                      <h4 className="font-display text-xs font-semibold tracking-wide text-forest-600/80 mb-4">
                        {col.heading}
                      </h4>
                      <ul className="space-y-2">
                        {col.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <li key={item.title}>
                              <button
                                onClick={() => handleMegaAction(item)}
                                className="w-full group flex items-start gap-3.5 p-2 -mx-2 rounded-xl hover:bg-canvas-100 transition-colors text-left"
                              >
                                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas-100 border border-canvas-200 text-forest-700 group-hover:bg-forest-900 group-hover:text-gold-400 group-hover:border-forest-900 transition-colors">
                                  <Icon className="h-[18px] w-[18px]" />
                                </span>
                                <div>
                                  <p className="font-display font-bold text-[15px] text-forest-900 group-hover:text-crimson-600 transition-colors leading-snug">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-forest-600/80 mt-0.5 leading-snug">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* 4th Column: Dark Forest Spotlight Card (Like "আজকের চাঁদ" Card!) */}
                <div className="col-span-3">
                  <div className="relative h-full overflow-hidden rounded-2xl bg-forest-900 p-6 text-white flex flex-col justify-between">
                    {/* Decorative contour arcs */}
                    <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-16 -bottom-16 h-48 w-48 rounded-full border border-gold-400/15" />

                    <div>
                      <p className="text-xs text-canvas-300/80 mb-5">
                        {currentMega.spotlight.eyebrow}
                      </p>
                      <div className="flex items-center gap-4 mb-5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f0e5c8] text-forest-950 font-display font-bold text-lg shadow-inner">
                          {currentMega.spotlight.badgeText}
                        </div>
                        <div>
                          <h5 className="font-display text-xl font-bold leading-snug text-white">
                            {currentMega.spotlight.title}
                          </h5>
                          <p className="text-xs text-gold-300 mt-0.5">
                            {currentMega.spotlight.subtitle}
                          </p>
                        </div>
                      </div>
                      <p className="text-[13px] text-canvas-200/80 leading-relaxed">
                        {currentMega.spotlight.description}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveMenu(null);
                        onNavigate('shop', currentMega.spotlight.category || 'all');
                      }}
                      className="mt-6 self-start font-display font-bold text-sm text-gold-300 hover:text-gold-400 border-b border-gold-400/70 pb-0.5 transition-colors"
                    >
                      {currentMega.spotlight.ctaLabel}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-canvas-200 shadow-lg max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('storefront');
                }}
                className="px-4 py-2.5 rounded-xl bg-canvas-100 text-forest-900 font-display font-bold text-left"
              >
                হোম
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('shop', 'all');
                }}
                className="px-4 py-2.5 rounded-xl bg-canvas-100 text-forest-900 font-display font-bold text-left"
              >
                সব কালেকশন
              </button>
            </div>
            {MEGA_MENUS.map((menu) => (
              <div key={menu.key} className="space-y-2 border-t border-canvas-200 pt-3">
                <p className="font-display font-bold text-xs text-forest-600 uppercase tracking-wider">
                  {menu.label}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {menu.columns
                    .flatMap((c) => c.items)
                    .map((item) => (
                      <button
                        key={item.title}
                        onClick={() => handleMegaAction(item)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-canvas-100 text-sm text-forest-900"
                      >
                        <span>{item.title}</span>
                        <span className="text-xs text-forest-600/70">{item.subtitle}</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
            <div className="border-t border-canvas-200 pt-4 flex gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  if (currentUser) onNavigate('account');
                  else onOpenAuth();
                }}
                className="flex-1 py-2.5 rounded-xl bg-gold-400 text-forest-950 font-display font-bold text-sm"
              >
                {currentUser ? 'আমার অ্যাকাউন্ট' : 'লগইন / সাইন ইন'}
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenTrackOrder();
                }}
                className="flex-1 py-2.5 rounded-xl border border-forest-900/20 text-forest-900 font-display font-bold text-sm"
              >
                অর্ডার ট্র্যাক
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

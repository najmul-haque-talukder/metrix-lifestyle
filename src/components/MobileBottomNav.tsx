import React from 'react';
import { CategorySlug, ViewMode } from '../types';
import { Lang } from '../utils/i18n';
import { toBnNumber } from '../utils/format';

interface MobileBottomNavProps {
  viewMode: ViewMode;
  cartCount: number;
  isLoggedIn: boolean;
  lang: Lang;
  onNavigate: (view: ViewMode, category?: CategorySlug | 'all') => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  viewMode,
  cartCount,
  isLoggedIn,
  lang,
  onNavigate,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
}) => {
  const isEn = lang === 'en';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-canvas-200 shadow-[0_-6px_24px_rgba(8,20,17,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-5 h-16">
        <button
          onClick={() => onNavigate('storefront')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            viewMode === 'storefront' ? 'text-crimson-600' : 'text-forest-700'
          }`}
        >
          <i className={`text-[19px] leading-none ${viewMode === 'storefront' ? 'fi fi-sr-home' : 'fi fi-rr-home'}`} />
          <span>{isEn ? 'Home' : 'হোম'}</span>
        </button>

        <button
          onClick={() => onNavigate('shop', 'all')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            viewMode === 'shop' ? 'text-crimson-600' : 'text-forest-700'
          }`}
        >
          <i className={`text-[19px] leading-none ${viewMode === 'shop' ? 'fi fi-sr-apps' : 'fi fi-rr-apps'}`} />
          <span>{isEn ? 'Shop' : 'শপ'}</span>
        </button>

        <button
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-forest-700 active:text-crimson-600"
        >
          <i className="fi fi-rr-search text-[19px] leading-none" />
          <span>{isEn ? 'Search' : 'খুঁজুন'}</span>
        </button>

        <button
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-forest-700 active:text-crimson-600"
        >
          <div className="relative">
            <i className="fi fi-rr-shopping-bag text-[19px] leading-none" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson-500 text-white text-[10px] font-sans font-bold flex items-center justify-center">
                {isEn ? cartCount : toBnNumber(cartCount)}
              </span>
            )}
          </div>
          <span>{isEn ? 'Cart' : 'কার্ট'}</span>
        </button>

        <button
          onClick={() => (isLoggedIn ? onNavigate('account') : onOpenAuth())}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            viewMode === 'account' ? 'text-crimson-600' : 'text-forest-700'
          }`}
        >
          <i className={`text-[19px] leading-none ${viewMode === 'account' ? 'fi fi-sr-user' : 'fi fi-rr-user'}`} />
          <span>{isLoggedIn ? (isEn ? 'Account' : 'প্রোফাইল') : isEn ? 'Sign In' : 'লগইন'}</span>
        </button>
      </div>
    </nav>
  );
};

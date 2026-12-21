import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorefrontSections } from './components/StorefrontSections';
import { ShopCatalog } from './components/ShopCatalog';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { AccountDashboard } from './components/AccountDashboard';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PromoPopupModal } from './components/PromoPopupModal';
import {
  QuickSearchModal,
  SizeGuideModal,
  TrackOrderModal,
} from './components/UtilityModals';
import {
  SEED_DROPS,
  SEED_HERO_SLIDES,
  SEED_ORDERS,
  SEED_POPUP,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  SEED_USERS,
} from './data/seed';
import {
  CartItem,
  CategorySlug,
  DropEvent,
  HeroSlide,
  Order,
  OrderStatus,
  Product,
  ProductSize,
  PromoPopupConfig,
  StoreSettings,
  User,
  ViewMode,
} from './types';
import { Lang } from './utils/i18n';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('storefront');
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState<Lang>(() => loadStorage('metrix_lang_v1', 'bn'));

  useEffect(() => localStorage.setItem('metrix_lang_v1', JSON.stringify(lang)), [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));

  // Persistent Store Data (shared live between Storefront, User Account & Admin!)
  const [products, setProducts] = useState<Product[]>(() =>
    loadStorage('metrix_products_v1', SEED_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStorage('metrix_orders_v1', SEED_ORDERS)
  );
  const [users, setUsers] = useState<User[]>(() =>
    loadStorage('metrix_users_v1', SEED_USERS)
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadStorage('metrix_current_user_v1', null)
  );
  const [drops, setDrops] = useState<DropEvent[]>(() =>
    loadStorage('metrix_drops_v1', SEED_DROPS)
  );
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() =>
    loadStorage('metrix_slides_v1', SEED_HERO_SLIDES)
  );
  const [popupConfig, setPopupConfig] = useState<PromoPopupConfig>(() =>
    loadStorage('metrix_popup_v1', SEED_POPUP)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadStorage('metrix_settings_v1', SEED_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('metrix_cart_v1', []));

  // Modals & Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => localStorage.setItem('metrix_products_v1', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('metrix_orders_v1', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('metrix_users_v1', JSON.stringify(users)), [users]);
  useEffect(
    () => localStorage.setItem('metrix_current_user_v1', JSON.stringify(currentUser)),
    [currentUser]
  );
  useEffect(() => localStorage.setItem('metrix_drops_v1', JSON.stringify(drops)), [drops]);
  useEffect(() => localStorage.setItem('metrix_slides_v1', JSON.stringify(heroSlides)), [heroSlides]);
  useEffect(() => localStorage.setItem('metrix_popup_v1', JSON.stringify(popupConfig)), [popupConfig]);
  useEffect(() => localStorage.setItem('metrix_settings_v1', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('metrix_cart_v1', JSON.stringify(cart)), [cart]);

  // Smart timed promotional popup trigger
  useEffect(() => {
    if (!popupConfig.enabled || viewMode !== 'storefront') return;
    if (popupConfig.showOncePerSession && sessionStorage.getItem('metrix_popup_seen') === '1') {
      return;
    }
    const timer = setTimeout(() => {
      setPopupOpen(true);
      if (popupConfig.showOncePerSession) {
        sessionStorage.setItem('metrix_popup_seen', '1');
      }
    }, Math.max(0, popupConfig.delaySeconds) * 1000);
    return () => clearTimeout(timer);
  }, [popupConfig.enabled, popupConfig.delaySeconds, popupConfig.showOncePerSession, viewMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleNavigate = (view: ViewMode, category: CategorySlug | 'all' = 'all') => {
    if (view === 'account' && !currentUser) {
      setAuthOpen(true);
      return;
    }
    setViewMode(view);
    if (view === 'shop') setSelectedCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToSection = (sectionId: string) => {
    if (viewMode !== 'storefront') {
      setViewMode('storefront');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroSearch = (q: string) => {
    setSearchQuery(q);
    setSelectedCategory('all');
    setViewMode('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product: Product, size: ProductSize, color: string, qty: number) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (it) => it.productId === product.id && it.size === size && it.color === color
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], qty: copy[existingIdx].qty + qty };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          size,
          color,
          qty,
        },
      ];
    });
    showToast(`✓ "${product.name}" ব্যাগে যোগ হয়েছে`);
    setCartOpen(true);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.sizes.includes('L') ? 'L' : product.sizes[0] || 'M';
    const defaultColor = product.colors[0]?.name || 'স্ট্যান্ডার্ড';
    addToCart(product, defaultSize, defaultColor, 1);
  };

  const handleUpdateQty = (idx: number, delta: number) => {
    setCart((prev) => {
      const copy = [...prev];
      const nextQty = copy[idx].qty + delta;
      if (nextQty <= 0) copy.splice(idx, 1);
      else copy[idx] = { ...copy[idx], qty: nextQty };
      return copy;
    });
  };

  const handleRemoveCartItem = (idx: number) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePlaceOrder = (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Order => {
    const nextNum = 1005 + orders.length;
    const newOrder: Order = {
      ...orderData,
      id: `MX-${nextNum}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    // Decrease product stock live
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = orderData.items.filter((i) => i.productId === p.id);
        if (!ordered.length) return p;
        const totalQty = ordered.reduce((s, i) => s + i.qty, 0);
        return {
          ...p,
          stock: Math.max(0, p.stock - totalQty),
          soldCount: p.soldCount + totalQty,
        };
      })
    );
    setCart([]);
    return newOrder;
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    showToast(`স্বাগতম, ${user.name}!`);
    if (user.role === 'admin') {
      setViewMode('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRegister = (newUser: User) => {
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    showToast(`অ্যাকাউন্ট তৈরি হয়েছে! স্বাগতম, ${newUser.name}`);
  };

  const handleUpdateProfile = (updated: User) => {
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    showToast('প্রোফাইল তথ্য আপডেট হয়েছে');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setViewMode('storefront');
    showToast('আপনি সফলভাবে লগআউট করেছেন');
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const handleResetAllData = () => {
    setProducts(SEED_PRODUCTS);
    setOrders(SEED_ORDERS);
    setUsers(SEED_USERS);
    setDrops(SEED_DROPS);
    setHeroSlides(SEED_HERO_SLIDES);
    setPopupConfig(SEED_POPUP);
    setSettings(SEED_SETTINGS);
    setCart([]);
    sessionStorage.removeItem('metrix_popup_seen');
    showToast(lang === 'en' ? 'Demo data restored!' : 'ডেমো ডেটা রিসেট হয়েছে!');
  };

  if (viewMode === 'admin') {
    return (
      <>
        <AdminDashboard
          products={products}
          orders={orders}
          users={users}
          currentUser={currentUser}
          drops={drops}
          heroSlides={heroSlides}
          popupConfig={popupConfig}
          settings={settings}
          lang={lang}
          onToggleLang={toggleLang}
          onExitAdmin={() => handleNavigate('storefront')}
          onAddProduct={(p) => {
            setProducts((prev) => [p, ...prev]);
            showToast(lang === 'en' ? 'Product added!' : 'নতুন পণ্য সফলভাবে যুক্ত হয়েছে');
          }}
          onUpdateProduct={(p) => {
            setProducts((prev) => prev.map((x) => (x.id === p.id ? p : x)));
            showToast(lang === 'en' ? 'Product updated!' : 'পণ্য আপডেট হয়েছে');
          }}
          onDeleteProduct={(id) => {
            setProducts((prev) => prev.filter((x) => x.id !== id));
            showToast(lang === 'en' ? 'Product deleted!' : 'পণ্য মুছে ফেলা হয়েছে');
          }}
          onUpdateOrderStatus={(orderId, status: OrderStatus) => {
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
            showToast(lang === 'en' ? 'Order status updated!' : 'অর্ডারের অবস্থা আপডেট হয়েছে');
          }}
          onMarkEmailSent={(orderId) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      confirmationEmailSent: true,
                      confirmationEmailSentAt: new Date().toISOString(),
                    }
                  : o
              )
            );
            showToast(
              lang === 'en'
                ? 'Order marked as confirmation email sent!'
                : 'কনফার্মেশন ইমেইল পাঠানো হয়েছে হিসেবে চিহ্নিত!'
            );
          }}
          onDeleteOrder={(orderId) => {
            setOrders((prev) => prev.filter((o) => o.id !== orderId));
            showToast(lang === 'en' ? 'Order deleted!' : 'অর্ডার মুছে ফেলা হয়েছে');
          }}
          onDeleteUser={(userId) => {
            setUsers((prev) => prev.filter((u) => u.id !== userId));
            showToast(lang === 'en' ? 'Customer removed!' : 'গ্রাহক মুছে ফেলা হয়েছে');
          }}
          onAddDrop={(d) => {
            setDrops((prev) => [d, ...prev]);
            showToast(lang === 'en' ? 'Drop added!' : 'নতুন ড্রপ যুক্ত হয়েছে');
          }}
          onDeleteDrop={(id) => setDrops((prev) => prev.filter((d) => d.id !== id))}
          onUpdateHeroSlides={(slides) => {
            setHeroSlides(slides);
            showToast(lang === 'en' ? 'Hero slider updated!' : 'হিরো স্লাইডার আপডেট হয়েছে');
          }}
          onUpdatePopupConfig={(cfg) => {
            setPopupConfig(cfg);
            showToast(lang === 'en' ? 'Popup settings saved!' : 'পপ-আপ সেটিংস সংরক্ষিত হয়েছে');
          }}
          onPreviewPopup={() => setPopupOpen(true)}
          onUpdateSettings={(s) => setSettings(s)}
          onResetAllData={handleResetAllData}
        />
        <PromoPopupModal
          open={popupOpen}
          config={popupConfig}
          lang={lang}
          onClose={() => setPopupOpen(false)}
          onAction={(cat) => {
            setPopupOpen(false);
            handleNavigate('shop', cat);
          }}
        />
      </>
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas-100 pb-16 md:pb-0">
      <Navbar
        viewMode={viewMode}
        cartCount={cartCount}
        currentUser={currentUser}
        lang={lang}
        onToggleLang={toggleLang}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenTrackOrder={() => setTrackOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      <main className="flex-1">
        {viewMode === 'storefront' ? (
          <>
            <HeroSection
              lang={lang}
              slides={heroSlides}
              overlayOpacity={settings.heroOverlayOpacity ?? 35}
              onSearch={handleHeroSearch}
              onSelectCategory={(cat) => {
                setSearchQuery('');
                handleNavigate('shop', cat);
              }}
            />
            <StorefrontSections
              products={products}
              drops={drops}
              settings={settings}
              lang={lang}
              onSelectCategory={(cat) => {
                setSearchQuery('');
                handleNavigate('shop', cat);
              }}
              onOpenProduct={(p) => setActiveProduct(p)}
              onQuickAdd={handleQuickAdd}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
              onOpenTrackOrder={() => setTrackOpen(true)}
            />
          </>
        ) : viewMode === 'account' && currentUser ? (
          <AccountDashboard
            user={currentUser}
            orders={orders}
            onBackHome={() => handleNavigate('storefront')}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            onOpenShop={() => handleNavigate('shop', 'all')}
          />
        ) : (
          <ShopCatalog
            products={products}
            selectedCategory={selectedCategory}
            initialQuery={searchQuery}
            lang={lang}
            onChangeCategory={setSelectedCategory}
            onBackHome={() => handleNavigate('storefront')}
            onOpenProduct={(p) => setActiveProduct(p)}
            onQuickAdd={handleQuickAdd}
          />
        )}
      </main>

      <Footer
        settings={settings}
        lang={lang}
        onNavigate={handleNavigate}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenTrackOrder={() => setTrackOpen(true)}
      />

      {/* Interactive Modals & Drawers */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addToCart}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        currentUser={currentUser}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <AuthModal
        open={authOpen}
        users={users}
        onClose={() => setAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
      <TrackOrderModal open={trackOpen} orders={orders} onClose={() => setTrackOpen(false)} />
      <QuickSearchModal
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setActiveProduct(p)}
        onSearchAll={handleHeroSearch}
      />

      <PromoPopupModal
        open={popupOpen}
        config={popupConfig}
        lang={lang}
        onClose={() => setPopupOpen(false)}
        onAction={(cat) => handleNavigate('shop', cat)}
      />

      <MobileBottomNav
        viewMode={viewMode}
        cartCount={cartCount}
        isLoggedIn={!!currentUser}
        lang={lang}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-forest-900 text-gold-300 font-display font-bold text-sm shadow-xl border border-gold-400/30 animate-megamenu whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

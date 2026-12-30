import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorefrontSections } from './components/StorefrontSections';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  QuickSearchModal,
  SizeGuideModal,
  TrackOrderModal,
} from './components/UtilityModals';

// Code-split heavy views & modals for instant mobile homepage load
const ShopCatalog = lazy(() =>
  import('./components/ShopCatalog').then((m) => ({ default: m.ShopCatalog }))
);
const ProductOrderPage = lazy(() =>
  import('./components/ProductOrderPage').then((m) => ({ default: m.ProductOrderPage }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const AccountDashboard = lazy(() =>
  import('./components/AccountDashboard').then((m) => ({ default: m.AccountDashboard }))
);
const PromoPopupModal = lazy(() =>
  import('./components/PromoPopupModal').then((m) => ({ default: m.PromoPopupModal }))
);
const InstallAppModal = lazy(() =>
  import('./components/InstallAppModal').then((m) => ({ default: m.InstallAppModal }))
);
import {
  LOOKBOOK_STORIES,
  SEED_DROPS,
  SEED_HERO_SLIDES,
  SEED_ORDERS,
  SEED_POPUP,
  SEED_PRODUCTS,
  SEED_RUNWAY_LOOKS,
  SEED_SETTINGS,
  SEED_USERS,
  STYLE_GUIDES,
} from './data/seed';
import {
  AdminNotification,
  CartItem,
  CategorySlug,
  DropEvent,
  HeroSlide,
  LookbookStory,
  Order,
  OrderStatus,
  Product,
  ProductSize,
  PromoPopupConfig,
  RunwayLook,
  StoreSettings,
  StyleGuide,
  User,
  ViewMode,
} from './types';
import { Lang } from './utils/i18n';
import { dedupeUsers, normalizeEmail, normalizePhone } from './utils/security';
import { formatTaka } from './utils/format';
import { clearAuthSession, getActiveSession, hashPassword } from './utils/auth';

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
    dedupeUsers(loadStorage('metrix_users_v2', SEED_USERS))
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadStorage('metrix_current_user_v1', null)
  );
  const [drops, setDrops] = useState<DropEvent[]>(() =>
    loadStorage('metrix_drops_v1', SEED_DROPS)
  );
  const [styleGuides, setStyleGuides] = useState<StyleGuide[]>(() =>
    loadStorage('metrix_guides_v1', STYLE_GUIDES)
  );
  const [lookbookStories, setLookbookStories] = useState<LookbookStory[]>(() =>
    loadStorage('metrix_stories_v1', LOOKBOOK_STORIES)
  );
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() =>
    loadStorage('metrix_slides_v1', SEED_HERO_SLIDES)
  );
  const [runwayLooks, setRunwayLooks] = useState<RunwayLook[]>(() =>
    loadStorage('metrix_runway_looks_v1', SEED_RUNWAY_LOOKS)
  );
  const [popupConfig, setPopupConfig] = useState<PromoPopupConfig>(() =>
    loadStorage('metrix_popup_v1', SEED_POPUP)
  );
  const [settings, setSettings] = useState<StoreSettings>(() => {
    const loaded = loadStorage('metrix_settings_v1', SEED_SETTINGS);
    const fixEmail = (val?: string) =>
      !val || val === 'hello@metrixlifestyle.com' || val === 'metrixjerseys@gmail'
        ? 'metrixjerseys@gmail.com'
        : val;
    return {
      ...SEED_SETTINGS,
      ...loaded,
      email: fixEmail(loaded.email),
      emailSenderAddress: fixEmail(loaded.emailSenderAddress),
      emailReplyTo: fixEmail(loaded.emailReplyTo),
    };
  });
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('metrix_cart_v1', []));
  const [notifications, setNotifications] = useState<AdminNotification[]>(() =>
    loadStorage('metrix_notifications_v1', [])
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadStorage('metrix_sound_enabled_v1', true)
  );

  // Modals & Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [previousView, setPreviousView] = useState<ViewMode>('storefront');

  const openProductPage = (p: Product) => {
    if (viewMode !== 'product') setPreviousView(viewMode);
    setActiveProduct(p);
    setViewMode('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    setIsIosDevice(ios);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      showToast(lang === 'en' ? 'App installed!' : 'অ্যাপ ইনস্টল সম্পন্ন!');
    }
  };

  useEffect(() => localStorage.setItem('metrix_products_v1', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('metrix_orders_v1', JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem('metrix_users_v2', JSON.stringify(users)), [users]);
  useEffect(
    () => localStorage.setItem('metrix_current_user_v1', JSON.stringify(currentUser)),
    [currentUser]
  );

  // Enforce session expiry on load & auto-upgrade any legacy plain-text passwords to salted SHA-256
  useEffect(() => {
    const active = getActiveSession();
    if (currentUser && !active) {
      setCurrentUser(null);
      if (viewMode === 'account') setViewMode('storefront');
    }
    const needsMigration = users.some((u) => u.password && !u.password.startsWith('sha256:'));
    if (needsMigration) {
      Promise.all(
        users.map(async (u) =>
          u.password && !u.password.startsWith('sha256:')
            ? { ...u, password: await hashPassword(u.password) }
            : u
        )
      ).then((hashedUsers) => setUsers(hashedUsers));
    }
  }, []);
  useEffect(() => localStorage.setItem('metrix_drops_v1', JSON.stringify(drops)), [drops]);
  useEffect(() => localStorage.setItem('metrix_guides_v1', JSON.stringify(styleGuides)), [styleGuides]);
  useEffect(
    () => localStorage.setItem('metrix_stories_v1', JSON.stringify(lookbookStories)),
    [lookbookStories]
  );
  useEffect(() => localStorage.setItem('metrix_slides_v1', JSON.stringify(heroSlides)), [heroSlides]);
  useEffect(() => localStorage.setItem('metrix_runway_looks_v1', JSON.stringify(runwayLooks)), [runwayLooks]);
  useEffect(() => localStorage.setItem('metrix_popup_v1', JSON.stringify(popupConfig)), [popupConfig]);
  useEffect(() => localStorage.setItem('metrix_settings_v1', JSON.stringify(settings)), [settings]);

  // Production sync: load live store settings (including navItems visibility!) from PostgreSQL API
  useEffect(() => {
    const apiBase = ((import.meta as any).env?.VITE_API_URL || '').replace(/\/$/, '');
    const endpoint = apiBase ? `${apiBase}/api/settings` : '/api/settings';
    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === 'object' && Array.isArray(data.navItems) && data.navItems.length > 0) {
          setSettings((prev) => ({ ...prev, ...data }));
        }
      })
      .catch(() => {
        // Fallback silently to local state when API server is offline
      });
  }, []);
  // Real shareable Product & Category URL deep-linking (/?product=mx-p-101, /?page=shop&category=polo)
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const prodId = params.get('product');
      const page = params.get('page');
      const cat = params.get('category') as CategorySlug | 'all' | null;
      if (prodId) {
        const found = products.find((p) => p.id === prodId);
        if (found) setActiveProduct(found);
      } else {
        setActiveProduct(null);
      }
      if (page === 'shop') {
        setViewMode('shop');
        if (cat) setSelectedCategory(cat);
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [products]);

  // Keep browser URL & SEO meta title/description updated live for every product & category
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeProduct) {
      url.searchParams.set('product', activeProduct.id);
      document.title = `${activeProduct.name} — মেট্রিক্স লাইফস্টাইল`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', activeProduct.description || activeProduct.subtitle);
    } else {
      url.searchParams.delete('product');
      if (viewMode === 'shop') {
        url.searchParams.set('page', 'shop');
        url.searchParams.set('category', selectedCategory);
        document.title = `${selectedCategory === 'all' ? 'সব কালেকশন' : selectedCategory} — মেট্রিক্স লাইফস্টাইল`;
      } else {
        url.searchParams.delete('page');
        url.searchParams.delete('category');
        document.title = 'মেট্রিক্স লাইফস্টাইল — প্রতিদিনের স্টাইল, আপনার পরিচয়ে | Metrix Lifestyle';
      }
    }
    window.history.replaceState({}, '', url.pathname + (url.search || ''));
  }, [activeProduct, viewMode, selectedCategory]);

  // Live favicon update whenever admin changes favicon
  useEffect(() => {
    if (!settings.faviconUrl) return;
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = settings.faviconUrl;
  }, [settings.faviconUrl]);
  useEffect(() => localStorage.setItem('metrix_cart_v1', JSON.stringify(cart)), [cart]);
  useEffect(
    () => localStorage.setItem('metrix_notifications_v1', JSON.stringify(notifications)),
    [notifications]
  );
  useEffect(
    () => localStorage.setItem('metrix_sound_enabled_v1', JSON.stringify(soundEnabled)),
    [soundEnabled]
  );

  const playNotificationSound = () => {
    try {
      const audio = new Audio('/sounds/notification.mp3');
      audio.volume = 0.85;
      audio.play().catch(() => {
        // Ignore browser autoplay block until user interacts with page
      });
    } catch {
      // Ignore unsupported audio error
    }
  };

  const pushNotification = (
    type: 'order' | 'lead',
    title: string,
    message: string,
    targetId?: string
  ) => {
    const newItem: AdminNotification = {
      id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      targetId,
    };
    setNotifications((prev) => [newItem, ...prev].slice(0, 50));
    if (soundEnabled) {
      playNotificationSound();
    }
  };

  // Cross-tab real-time sync: if a new order or lead arrives from another tab, alert & play sound!
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'metrix_notifications_v1' && e.newValue) {
        try {
          const incoming = JSON.parse(e.newValue) as AdminNotification[];
          setNotifications((prev) => {
            if (incoming.length > prev.length && soundEnabled) {
              playNotificationSound();
            }
            return incoming;
          });
        } catch {
          // ignore malformed storage value
        }
      }
      if (e.key === 'metrix_orders_v1' && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
      if (e.key === 'metrix_users_v2' && e.newValue) {
        try {
          setUsers(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [soundEnabled]);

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

  const addToCart = (
    product: Product,
    size: ProductSize,
    color: string,
    qty: number,
    goDirectCheckout = false,
    selectedImage?: string
  ) => {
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
          image: selectedImage || product.image,
          price: product.price,
          size,
          color,
          qty,
        },
      ];
    });
    setCartInitialStep(goDirectCheckout ? 'checkout' : 'cart');
    if (!goDirectCheckout) {
      showToast(`✓ "${product.name}" কার্টে যোগ হয়েছে`);
    }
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
    pushNotification(
      'order',
      `নতুন অর্ডার #${newOrder.id}`,
      `${newOrder.customerName} · ${formatTaka(newOrder.total, lang)}`,
      newOrder.id
    );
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
    setUsers((prev) => {
      const nEmail = normalizeEmail(newUser.email);
      const nPhone = normalizePhone(newUser.phone);
      const exists = prev.some(
        (u) =>
          normalizeEmail(u.email) === nEmail ||
          (nPhone.length >= 9 && normalizePhone(u.phone) === nPhone)
      );
      if (exists) return prev;
      return dedupeUsers([...prev, newUser]);
    });
    setCurrentUser(newUser);
    pushNotification(
      'lead',
      `নতুন লিড: ${newUser.name}`,
      `${newUser.phone} · ${newUser.email}`,
      newUser.id
    );
    showToast(`অ্যাকাউন্ট তৈরি হয়েছে! স্বাগতম, ${newUser.name}`);
  };

  const handleUpdateProfile = (updated: User) => {
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    showToast('প্রোফাইল তথ্য আপডেট হয়েছে');
  };

  const handleLogout = () => {
    clearAuthSession();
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
    setStyleGuides(STYLE_GUIDES);
    setLookbookStories(LOOKBOOK_STORIES);
    setHeroSlides(SEED_HERO_SLIDES);
    setRunwayLooks(SEED_RUNWAY_LOOKS);
    setPopupConfig(SEED_POPUP);
    setSettings(SEED_SETTINGS);
    setCart([]);
    sessionStorage.removeItem('metrix_popup_seen');
    showToast(lang === 'en' ? 'Demo data restored!' : 'ডেমো ডেটা রিসেট হয়েছে!');
  };

  if (viewMode === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-canvas-100 text-forest-900 font-display font-bold text-sm">
            Loading Admin Dashboard...
          </div>
        }
      >
        <AdminDashboard
          products={products}
          orders={orders}
          users={users}
          currentUser={currentUser}
          drops={drops}
          styleGuides={styleGuides}
          lookbookStories={lookbookStories}
          heroSlides={heroSlides}
          runwayLooks={runwayLooks}
          popupConfig={popupConfig}
          settings={settings}
          notifications={notifications}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onTestSound={playNotificationSound}
          onMarkAllNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onMarkNotificationRead={(id) =>
            setNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, read: true } : n))
            )
          }
          onClearNotifications={() => setNotifications([])}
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
          onBulkMarkEmailsSent={(orderIds) => {
            const set = new Set(orderIds);
            const now = new Date().toISOString();
            setOrders((prev) =>
              prev.map((o) =>
                set.has(o.id)
                  ? { ...o, confirmationEmailSent: true, confirmationEmailSentAt: now }
                  : o
              )
            );
            showToast(
              lang === 'en'
                ? `${orderIds.length} orders marked as emailed!`
                : `${orderIds.length}টি অর্ডারে ইমেইল পাঠানো হয়েছে হিসেবে চিহ্নিত!`
            );
          }}
          onDeleteOrder={(orderId) => {
            setOrders((prev) => prev.filter((o) => o.id !== orderId));
            showToast(lang === 'en' ? 'Order deleted!' : 'অর্ডার মুছে ফেলা হয়েছে');
          }}
          onDeleteUser={(userId) => {
            setUsers((prev) => prev.filter((u) => u.id !== userId));
            showToast(lang === 'en' ? 'Account removed!' : 'অ্যাকাউন্ট মুছে ফেলা হয়েছে');
          }}
          onAddUser={(newUser) => {
            setUsers((prev) => [...prev, newUser]);
            showToast(
              lang === 'en'
                ? `${newUser.name} added to team!`
                : `"${newUser.name}" টিমে যুক্ত হয়েছে!`
            );
          }}
          onUpdateUser={(updatedUser) => {
            setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
            if (currentUser?.id === updatedUser.id) setCurrentUser(updatedUser);
            showToast(lang === 'en' ? 'Account updated!' : 'অ্যাকাউন্ট আপডেট হয়েছে');
          }}
          onAddDrop={(d) => {
            setDrops((prev) => [d, ...prev]);
            showToast(lang === 'en' ? 'Drop added!' : 'নতুন ড্রপ যুক্ত হয়েছে');
          }}
          onDeleteDrop={(id) => setDrops((prev) => prev.filter((d) => d.id !== id))}
          onUpdateStyleGuides={(guides) => {
            setStyleGuides(guides);
            showToast(lang === 'en' ? 'Style guides updated!' : 'গাইড আপডেট হয়েছে');
          }}
          onUpdateLookbookStories={(stories) => {
            setLookbookStories(stories);
            showToast(lang === 'en' ? 'Lookbook updated!' : 'লুকবুক আপডেট হয়েছে');
          }}
          onUpdateHeroSlides={(slides) => {
            setHeroSlides(slides);
            showToast(lang === 'en' ? 'Hero slider updated!' : 'হিরো স্লাইডার আপডেট হয়েছে');
          }}
          onUpdateRunwayLooks={(looks) => {
            setRunwayLooks(looks);
            showToast(lang === 'en' ? 'Runway models updated!' : 'রানওয়ে মডেল আপডেট হয়েছে');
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
      </Suspense>
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-canvas-100 pb-16 md:pb-0">
      <Navbar
        viewMode={viewMode}
        cartCount={cartCount}
        currentUser={currentUser}
        lang={lang}
        logoUrl={settings.logoUrl}
        navItems={settings.navItems}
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
              runwayLooks={runwayLooks}
              products={products}
              overlayOpacity={settings.heroOverlayOpacity ?? 25}
              onSearch={handleHeroSearch}
              onSelectCategory={(cat) => {
                setSearchQuery('');
                handleNavigate('shop', cat);
              }}
              onOpenProduct={openProductPage}
              onAddSingleItem={(prod, size) => {
                const defaultColor = prod.colors[0]?.name || 'স্ট্যান্ডার্ড';
                addToCart(prod, size, defaultColor, 1);
              }}
              onAddCombo={(comboItems, lookTitle, discountPercent) => {
                setCart((prev) => {
                  const next = [...prev];
                  for (const { product, size } of comboItems) {
                    const color = product.colors[0]?.name || 'স্ট্যান্ডার্ড';
                    const existingIdx = next.findIndex(
                      (it) =>
                        it.productId === product.id &&
                        it.size === size &&
                        it.color === color
                    );
                    if (existingIdx >= 0) {
                      next[existingIdx] = {
                        ...next[existingIdx],
                        qty: next[existingIdx].qty + 1,
                      };
                    } else {
                      next.push({
                        productId: product.id,
                        name: product.name,
                        image: product.image,
                        price: product.price,
                        size,
                        color,
                        qty: 1,
                      });
                    }
                  }
                  return next;
                });
                setCartInitialStep('cart');
                showToast(
                  lang === 'en'
                    ? `✓ "${lookTitle}" combo added (${discountPercent}% off)!`
                    : `✓ "${lookTitle}" কম্বো কার্টে যোগ হয়েছে (${discountPercent}% ছাড়)!`
                );
                setCartOpen(true);
              }}
            />
            <StorefrontSections
              products={products}
              drops={drops}
              styleGuides={styleGuides}
              lookbookStories={lookbookStories}
              settings={settings}
              lang={lang}
              onSelectCategory={(cat) => {
                setSearchQuery('');
                handleNavigate('shop', cat);
              }}
              onOpenProduct={openProductPage}
              onQuickAdd={handleQuickAdd}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
              onOpenTrackOrder={() => setTrackOpen(true)}
            />
          </>
        ) : viewMode === 'product' && activeProduct ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm text-forest-600 font-medium">
                {lang === 'en' ? 'Loading product...' : 'পণ্য লোড হচ্ছে...'}
              </div>
            }
          >
            <ProductOrderPage
              product={activeProduct}
              allProducts={products}
              settings={settings}
              currentUser={currentUser}
              lang={lang}
              onBack={() => {
                setViewMode(previousView === 'product' ? 'shop' : previousView);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectProduct={openProductPage}
              onAddToCart={(p, s, c, q, img) => addToCart(p, s, c, q, false, img)}
              onPlaceDirectOrder={handlePlaceOrder}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
              onOpenTrackOrder={() => setTrackOpen(true)}
            />
          </Suspense>
        ) : viewMode === 'account' && currentUser ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm text-forest-600 font-medium">
                {lang === 'en' ? 'Loading account...' : 'অ্যাকাউন্ট লোড হচ্ছে...'}
              </div>
            }
          >
            <AccountDashboard
              user={currentUser}
              orders={orders}
              onBackHome={() => handleNavigate('storefront')}
              onUpdateProfile={handleUpdateProfile}
              onLogout={handleLogout}
              onOpenShop={() => handleNavigate('shop', 'all')}
            />
          </Suspense>
        ) : (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm text-forest-600 font-medium">
                {lang === 'en' ? 'Loading collection...' : 'কালেকশন লোড হচ্ছে...'}
              </div>
            }
          >
            <ShopCatalog
              products={products}
              selectedCategory={selectedCategory}
              initialQuery={searchQuery}
              lang={lang}
              onChangeCategory={setSelectedCategory}
              onBackHome={() => handleNavigate('storefront')}
              onOpenProduct={openProductPage}
              onQuickAdd={handleQuickAdd}
            />
          </Suspense>
        )}
      </main>

      <Footer
        settings={settings}
        lang={lang}
        onNavigate={handleNavigate}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenTrackOrder={() => setTrackOpen(true)}
        onOpenInstallApp={() => setInstallModalOpen(true)}
      />

      {/* Interactive Modals & Drawers (Lazy-loaded on demand) */}
      <Suspense fallback={null}>
        {cartOpen && (
          <CartDrawer
            open={cartOpen}
            items={cart}
            allProducts={products}
            settings={settings}
            currentUser={currentUser}
            initialStep={cartInitialStep}
            onClose={() => {
              setCartOpen(false);
              setCartInitialStep('cart');
            }}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveCartItem}
            onQuickAddProduct={(p, s, c) => addToCart(p, s, c, 1, false, p.image)}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
        {authOpen && (
          <AuthModal
            open={authOpen}
            users={users}
            logoWhiteUrl={settings.logoWhiteUrl}
            onClose={() => setAuthOpen(false)}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onResetPassword={(userId, newPass) => {
              setUsers((prev) =>
                prev.map((u) => (u.id === userId ? { ...u, password: newPass } : u))
              );
              showToast(lang === 'en' ? 'Password reset successfully!' : 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে!');
            }}
          />
        )}
        {popupOpen && (
          <PromoPopupModal
            open={popupOpen}
            config={popupConfig}
            lang={lang}
            onClose={() => setPopupOpen(false)}
            onAction={(cat) => handleNavigate('shop', cat)}
          />
        )}
        {installModalOpen && (
          <InstallAppModal
            open={installModalOpen}
            lang={lang}
            canDirectInstall={!!deferredPrompt}
            isIos={isIosDevice}
            onInstallClick={handleInstallApp}
            onClose={() => setInstallModalOpen(false)}
          />
        )}
      </Suspense>

      <SizeGuideModal
        open={sizeGuideOpen}
        rows={settings.sizeChart}
        onClose={() => setSizeGuideOpen(false)}
      />
      <TrackOrderModal
        open={trackOpen}
        orders={orders}
        lang={lang}
        supportPhone={settings.phone}
        onClose={() => setTrackOpen(false)}
      />
      <QuickSearchModal
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={openProductPage}
        onSearchAll={handleHeroSearch}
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

      {/* Floating Mobile-Friendly WhatsApp & Back-to-Top Pills */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-30 flex flex-col items-end gap-2.5">
        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="h-10 w-10 rounded-full bg-white/95 border border-canvas-300 text-forest-900 shadow-lg hover:bg-forest-900 hover:text-gold-300 flex items-center justify-center transition-all active:scale-95"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
        {settings.whatsappUrl && (
          <a
            href={settings.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Support"
            className="h-12 w-12 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          >
            <MessageCircle className="h-6 w-6 fill-white/15" />
          </a>
        )}
      </div>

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

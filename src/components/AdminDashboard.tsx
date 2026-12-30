import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Calendar,
  Settings,
  LogOut,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Search,
  Users,
  Tag,
  Download,
  Printer,
  RotateCcw,
  ExternalLink,
  Minus,
  Mail,
  Send,
  Copy,
  Image as ImageIcon,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Upload,
  Bell,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { RunwayLooksAdminPanel } from './RunwayLooksAdminPanel';
import { IMAGE_PRESETS } from '../data/seed';
import { convertImageFileToWebP } from '../utils/webp';
import { verifyPassword, createLocalSession } from '../utils/auth';
import {
  AdminNotification,
  CategorySlug,
  CouponCode,
  DropEvent,
  HeroSlide,
  LookbookStory,
  NavItemConfig,
  Order,
  OrderStatus,
  Product,
  ProductColor,
  ProductSize,
  PromoPopupConfig,
  RunwayLook,
  SizeChartRow,
  SocialLink,
  SocialPlatform,
  StoreSettings,
  StyleGuide,
  User,
} from '../types';
import {
  formatTaka,
  getCategoryLabel,
  getOrderStatusLabel,
  ORDER_STATUS_META,
  toBnNumber,
} from '../utils/format';
import { Lang } from '../utils/i18n';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  users: User[];
  currentUser: User | null;
  drops: DropEvent[];
  styleGuides: StyleGuide[];
  lookbookStories: LookbookStory[];
  heroSlides: HeroSlide[];
  runwayLooks: RunwayLook[];
  popupConfig: PromoPopupConfig;
  settings: StoreSettings;
  notifications: AdminNotification[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTestSound: () => void;
  onMarkAllNotificationsRead: () => void;
  onMarkNotificationRead: (id: string) => void;
  onClearNotifications: () => void;
  lang: Lang;
  onToggleLang: () => void;
  onExitAdmin: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onMarkEmailSent: (orderId: string) => void;
  onBulkMarkEmailsSent: (orderIds: string[]) => void;
  onDeleteOrder: (orderId: string) => void;
  onDeleteUser: (userId: string) => void;
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onAddDrop: (drop: DropEvent) => void;
  onDeleteDrop: (id: string) => void;
  onUpdateStyleGuides: (guides: StyleGuide[]) => void;
  onUpdateLookbookStories: (stories: LookbookStory[]) => void;
  onUpdateHeroSlides: (slides: HeroSlide[]) => void;
  onUpdateRunwayLooks: (looks: RunwayLook[]) => void;
  onUpdatePopupConfig: (config: PromoPopupConfig) => void;
  onPreviewPopup: () => void;
  onUpdateSettings: (settings: StoreSettings) => void;
  onResetAllData: () => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'customers'
  | 'admins'
  | 'emails'
  | 'coupons'
  | 'slider'
  | 'popup'
  | 'content'
  | 'navtags'
  | 'drops'
  | 'settings';

const ALL_SIZES: ProductSize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  users,
  currentUser,
  drops,
  styleGuides,
  lookbookStories,
  heroSlides,
  runwayLooks,
  popupConfig,
  settings,
  notifications,
  soundEnabled,
  onToggleSound,
  onTestSound,
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
  onClearNotifications,
  lang,
  onToggleLang,
  onExitAdmin,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onMarkEmailSent,
  onBulkMarkEmailsSent,
  onDeleteOrder,
  onDeleteUser,
  onAddUser,
  onUpdateUser,
  onAddDrop,
  onDeleteDrop,
  onUpdateStyleGuides,
  onUpdateLookbookStories,
  onUpdateHeroSlides,
  onUpdateRunwayLooks,
  onUpdatePopupConfig,
  onPreviewPopup,
  onUpdateSettings,
  onResetAllData,
}) => {
  const isEn = lang === 'en';

  const [authed, setAuthed] = useState(currentUser?.role === 'admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [navSavedNotice, setNavSavedNotice] = useState(false);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'all'>('all');
  const [orderMonthFilter, setOrderMonthFilter] = useState<string>('all');
  const [customerSearch, setCustomerSearch] = useState('');
  // Lead filtering (default: 'day' as requested!)
  const [leadPeriodFilter, setLeadPeriodFilter] = useState<'day' | 'week' | 'month' | 'year' | 'all'>('day');
  const [leadProductFilter, setLeadProductFilter] = useState<string>('all');
  const [selectedLead, setSelectedLead] = useState<User | null>(null);

  // Multiple Admin & Staff Management state
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'staff'>('staff');
  const [newAdminPerms, setNewAdminPerms] = useState<string[]>(['orders', 'products']);
  const [adminResetTarget, setAdminResetTarget] = useState<User | null>(null);
  const [adminResetPass, setAdminResetPass] = useState('');
  const [adminTeamMsg, setAdminTeamMsg] = useState<string | null>(null);

  // Footer Social Media Management state
  const [newSocialPlatform, setNewSocialPlatform] = useState<SocialPlatform>('tiktok');
  const [newSocialLabel, setNewSocialLabel] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  const ALL_PERMISSIONS: { id: string; label: string; labelEn: string }[] = [
    { id: 'products', label: 'পণ্য', labelEn: 'Products' },
    { id: 'orders', label: 'অর্ডার', labelEn: 'Orders' },
    { id: 'customers', label: 'গ্রাহক ও লিড', labelEn: 'Leads' },
    { id: 'emails', label: 'ইমেইল সেন্টার', labelEn: 'Emails' },
    { id: 'content', label: 'স্লাইডার ও কন্টেন্ট', labelEn: 'Content' },
    { id: 'settings', label: 'স্টোর সেটিংস', labelEn: 'Settings' },
  ];

  const handleAddAdminAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim() || newAdminPass.length < 6) {
      setAdminTeamMsg(
        isEn
          ? 'Please enter name, email, and password (min 6 chars).'
          : 'নাম, ইমেইল ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।'
      );
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === newAdminEmail.trim().toLowerCase())) {
      setAdminTeamMsg(
        isEn ? 'An account with this email already exists.' : 'এই ইমেইল দিয়ে ইতিমধ্যেই অ্যাকাউন্ট আছে।'
      );
      return;
    }
    const created: User = {
      id: `usr-adm-${Date.now().toString().slice(-4)}`,
      name: newAdminName.trim(),
      email: newAdminEmail.trim().toLowerCase(),
      phone: newAdminPhone.trim(),
      password: newAdminPass,
      city: 'ঢাকা',
      address: '',
      role: newAdminRole,
      active: true,
      permissions:
        newAdminRole === 'admin' ? ALL_PERMISSIONS.map((p) => p.id) : newAdminPerms,
      devices: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddUser(created);
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('');
    setNewAdminPass('');
    setAdminTeamMsg(
      isEn ? `✓ ${created.name} added as ${created.role}!` : `✓ "${created.name}" যুক্ত হয়েছে!`
    );
    setTimeout(() => setAdminTeamMsg(null), 3000);
  };

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [emailModalOrder, setEmailModalOrder] = useState<Order | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  // 2-Step Delete Confirmation State (protects every destructive action!)
  const [pendingDelete, setPendingDelete] = useState<{
    label: string;
    step: 1 | 2;
    action: () => void;
  } | null>(null);

  // Bulk Stage Email Modal (GoHighLevel-style!)
  const [bulkEmailStage, setBulkEmailStage] = useState<OrderStatus | null>(null);
  const [editingTemplateStage, setEditingTemplateStage] = useState<OrderStatus>('pending');
  const [emailSavedNotice, setEmailSavedNotice] = useState(false);

  const requestDelete = (label: string, action: () => void) => {
    setPendingDelete({ label, step: 1, action });
  };

  const getOrderRecipientEmail = (order: Order) => {
    const matchedUser = users.find(
      (u) => u.id === order.userId || u.phone.replace(/\D/g, '') === order.phone.replace(/\D/g, '')
    );
    return order.email || matchedUser?.email || '';
  };

  const renderTemplate = (templateStr: string, order?: Order) => {
    const senderName = settings.emailSenderName || settings.brandName || 'Metrix Lifestyle';
    const itemsText = order
      ? order.items
          .map(
            (it, i) =>
              `${i + 1}. ${it.name} (Size: ${it.size}, Color: ${it.color}) x ${it.qty} = ${formatTaka(
                it.price * it.qty,
                lang
              )}`
          )
          .join('\n')
      : '1. Pine Green Polo (Size: L) x 1 = ৳1,290';

    return templateStr
      .replace(/\{\{sender_name\}\}/g, senderName)
      .replace(/\{\{name\}\}/g, order?.customerName || 'গ্রাহক')
      .replace(/\{\{order_id\}\}/g, order?.id || 'MX-XXXX')
      .replace(/\{\{total\}\}/g, order ? formatTaka(order.total, lang) : '৳1,360')
      .replace(/\{\{address\}\}/g, order?.address || 'আপনার ঠিকানা')
      .replace(/\{\{city\}\}/g, order?.city || 'ঢাকা')
      .replace(/\{\{phone\}\}/g, settings.phone || '01796759637')
      .replace(/\{\{items\}\}/g, itemsText);
  };

  const getStageTemplate = (stage: OrderStatus) => {
    const existing = settings.emailTemplates?.[stage];
    if (existing) return existing;
    return {
      subject: `Order #{{order_id}} Update (${getOrderStatusLabel(stage, 'en')}) — {{sender_name}}`,
      body: `আসসালামু আলাইকুম {{name}},\n\nআপনার অর্ডার (#{{order_id}})-এর বর্তমান অবস্থা: ${getOrderStatusLabel(
        stage,
        'bn'
      )}।\n\nমোট বিল: {{total}}\nঠিকানা: {{address}}, {{city}}\n\nসহায়তায়: {{phone}}\nশুভেচ্ছান্তে, {{sender_name}}`,
    };
  };

  const buildOrderEmail = (order: Order) => {
    const to = getOrderRecipientEmail(order);
    const tpl = getStageTemplate(order.status);
    return {
      to,
      fromName: settings.emailSenderName || 'Metrix Lifestyle',
      fromEmail: settings.emailSenderAddress || settings.email || 'metrixjerseys@gmail.com',
      subject: renderTemplate(tpl.subject, order),
      body: renderTemplate(tpl.body, order),
    };
  };

  // Drop form
  const [dropDay, setDropDay] = useState('');
  const [dropMonth, setDropMonth] = useState('ফেব্রুয়ারি');
  const [dropTitle, setDropTitle] = useState('');
  const [dropTag, setDropTag] = useState('নতুন ড্রপ');
  const [dropDesc, setDropDesc] = useState('');
  const [dropCat, setDropCat] = useState<'collection' | 'offer' | 'popup'>('collection');
  const [dropImg, setDropImg] = useState('/images/prod-polo.jpg');

  // Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState(10);
  const [couponMinOrder, setCouponMinOrder] = useState(1000);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [overlayDraft, setOverlayDraft] = useState<number>(settings.heroOverlayOpacity ?? 25);
  const [overlaySaved, setOverlaySaved] = useState(false);

  const [savedNotice, setSavedNotice] = useState(false);
  const [webpStatus, setWebpStatus] = useState<string | null>(null);

  const handleWebPUpload = async (
    file: File | undefined,
    onDone: (webpDataUrl: string) => void,
    maxWidth = 1200
  ) => {
    if (!file) return;
    try {
      const { dataUrl, originalKB, webpKB } = await convertImageFileToWebP(file, maxWidth, 0.82);
      onDone(dataUrl);
      setWebpStatus(`WebP ✓ (${originalKB} KB → ${webpKB} KB)`);
      setTimeout(() => setWebpStatus(null), 3500);
    } catch {
      setWebpStatus('Upload failed — try a valid image file.');
      setTimeout(() => setWebpStatus(null), 3000);
    }
  };

  // Style Guide form (supports Add + Edit + Set Featured Left Card!)
  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [guideTitle, setGuideTitle] = useState('');
  const [guideTag, setGuideTag] = useState('স্টাইল গাইড');
  const [guideReadTime, setGuideReadTime] = useState('৩ মিনিট পড়া');
  const [guideImage, setGuideImage] = useState('/images/cat-mens.jpg');
  const [guideCustomUrl, setGuideCustomUrl] = useState('');
  const [guideContent, setGuideContent] = useState('');

  // Lookbook Story form
  const [storyTitle, setStoryTitle] = useState('');
  const [storySubtitle, setStorySubtitle] = useState('');
  const [storyAuthor, setStoryAuthor] = useState('মেট্রিক্স এডিটোরিয়াল');
  const [storyDate, setStoryDate] = useState('ডিসেম্বর ২০২৬');
  const [storyImage, setStoryImage] = useState('/images/lookbook-story.jpg');
  const [storyCustomUrl, setStoryCustomUrl] = useState('');

  const handleAddGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guideTitle.trim()) return;
    if (editingGuideId) {
      onUpdateStyleGuides(
        styleGuides.map((g) =>
          g.id === editingGuideId
            ? {
                ...g,
                title: guideTitle.trim(),
                tag: guideTag.trim() || 'গাইড',
                readTime: guideReadTime.trim() || '৩ মিনিট পড়া',
                image: guideCustomUrl.trim() || guideImage,
                content: guideContent.trim() || g.content,
              }
            : g
        )
      );
      setEditingGuideId(null);
    } else {
      const newGuide: StyleGuide = {
        id: `sg-${Date.now().toString().slice(-4)}`,
        title: guideTitle.trim(),
        tag: guideTag.trim() || 'গাইড',
        readTime: guideReadTime.trim() || '৩ মিনিট পড়া',
        image: guideCustomUrl.trim() || guideImage,
        content: guideContent.trim() || 'বিস্তারিত তথ্য শীঘ্রই যুক্ত হবে।',
      };
      onUpdateStyleGuides([newGuide, ...styleGuides]);
    }
    setGuideTitle('');
    setGuideCustomUrl('');
    setGuideContent('');
  };

  const handleEditGuide = (g: StyleGuide) => {
    setEditingGuideId(g.id);
    setGuideTitle(g.title);
    setGuideTag(g.tag);
    setGuideReadTime(g.readTime);
    const isPreset = IMAGE_PRESETS.some((p) => p.value === g.image);
    setGuideImage(isPreset ? g.image : IMAGE_PRESETS[0].value);
    setGuideCustomUrl(isPreset ? '' : g.image);
    setGuideContent(g.content);
  };

  const handleMakeGuideFeatured = (id: string) => {
    const target = styleGuides.find((g) => g.id === id);
    if (!target) return;
    onUpdateStyleGuides([target, ...styleGuides.filter((g) => g.id !== id)]);
  };

  const handleAddStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTitle.trim()) return;
    const newStory: LookbookStory = {
      id: `lb-${Date.now().toString().slice(-4)}`,
      title: storyTitle.trim(),
      subtitle: storySubtitle.trim() || 'মেট্রিক্স লাইফস্টাইল লুকবুক স্টোরি।',
      author: storyAuthor.trim() || 'মেট্রিক্স এডিটোরিয়াল',
      date: storyDate.trim() || 'ডিসেম্বর ২০২৬',
      image: storyCustomUrl.trim() || storyImage,
    };
    onUpdateLookbookStories([newStory, ...lookbookStories]);
    setStoryTitle('');
    setStorySubtitle('');
    setStoryCustomUrl('');
  };

  // Navigation & Tags Manager State
  const [newNavLabel, setNewNavLabel] = useState('');
  const [newNavLabelEn, setNewNavLabelEn] = useState('');
  const [newNavType, setNewNavType] = useState<'shop' | 'section' | 'url'>('shop');
  const [newNavTarget, setNewNavTarget] = useState('polo');
  const [newTagInput, setNewTagInput] = useState('');

  const currentNavItems: NavItemConfig[] = settings.navItems || [
    { id: 'nav-home', label: 'হোম', labelEn: 'Home', type: 'home', target: 'storefront', visible: true },
    { id: 'nav-shop', label: 'কালেকশন', labelEn: 'Collection', type: 'shop', target: 'all', visible: true },
    { id: 'nav-mens', label: 'পুরুষদের', labelEn: 'Men', type: 'mega', target: 'mens', visible: true },
    { id: 'nav-womens', label: 'নারীদের', labelEn: 'Women', type: 'mega', target: 'womens', visible: true },
    { id: 'nav-toolbox', label: 'টুলবক্স', labelEn: 'Toolbox', type: 'mega', target: 'toolbox', visible: true },
    { id: 'nav-lookbook', label: 'লুকবুক', labelEn: 'Lookbook', type: 'section', target: 'lookbook', visible: true },
    { id: 'nav-drops', label: 'অফার ও ড্রপ', labelEn: 'Offers & Drops', type: 'section', target: 'drops', visible: true },
  ];

  const currentTags: string[] = settings.availableTags || [
    'বেস্টসেলার', 'নতুন ড্রপ', 'ট্রেন্ডিং', 'উইন্টার এডিট', 'সিগনেচার', 'লিমিটেড', 'জনপ্রিয়',
  ];

  const handleAddNavItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNavLabel.trim()) return;
    const item: NavItemConfig = {
      id: `nav-${Date.now().toString().slice(-4)}`,
      label: newNavLabel.trim(),
      labelEn: newNavLabelEn.trim() || newNavLabel.trim(),
      type: newNavType,
      target: newNavTarget.trim() || 'all',
      visible: true,
    };
    onUpdateSettings({ ...settings, navItems: [...currentNavItems, item] });
    setNewNavLabel('');
    setNewNavLabelEn('');
  };

  const handleMoveNav = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= currentNavItems.length) return;
    const copy = [...currentNavItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onUpdateSettings({ ...settings, navItems: copy });
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTagInput.trim();
    if (!tag || currentTags.includes(tag)) return;
    onUpdateSettings({ ...settings, availableTags: [...currentTags, tag] });
    setNewTagInput('');
  };

  // Popup draft
  const [popupDraft, setPopupDraft] = useState<PromoPopupConfig>(popupConfig);
  const [popupSaved, setPopupSaved] = useState(false);

  // Hero Slider new slide form
  const [slideTitle, setSlideTitle] = useState('');
  const [slideHighlight, setSlideHighlight] = useState('');
  const [slideEyebrow, setSlideEyebrow] = useState('মেট্রিক্স লাইফস্টাইল · নতুন ড্রপ');
  const [slideImage, setSlideImage] = useState('/images/hero-banner.jpg');
  const [slideCustomUrl, setSlideCustomUrl] = useState('');
  const [slideCat, setSlideCat] = useState<CategorySlug | 'all'>('all');

  const handleAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim()) return;
    const newSlide: HeroSlide = {
      id: `hs-${Date.now().toString().slice(-4)}`,
      eyebrow: slideEyebrow.trim() || 'মেট্রিক্স লাইফস্টাইল',
      eyebrowEn: 'Metrix Lifestyle · Featured',
      title: slideTitle.trim(),
      titleEn: slideTitle.trim(),
      highlight: slideHighlight.trim() || 'নতুন কালেকশন',
      highlightEn: slideHighlight.trim() || 'New Collection',
      image: slideCustomUrl.trim() || slideImage,
      ctaLabel: 'কালেকশন দেখুন',
      ctaLabelEn: 'Explore Now',
      ctaCategory: slideCat,
      active: true,
    };
    onUpdateHeroSlides([...heroSlides, newSlide]);
    setSlideTitle('');
    setSlideHighlight('');
    setSlideCustomUrl('');
  };

  const handleMoveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= heroSlides.length) return;
    const copy = [...heroSlides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onUpdateHeroSlides(copy);
  };

  const handleToggleSlide = (id: string) => {
    onUpdateHeroSlides(heroSlides.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  const handleDeleteSlide = (id: string) => {
    if (heroSlides.length <= 1) return;
    onUpdateHeroSlides(heroSlides.filter((s) => s.id !== id));
  };

  const handleSavePopup = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePopupConfig(popupDraft);
    setPopupSaved(true);
    setTimeout(() => setPopupSaved(false), 2200);
  };

  // Product form draft
  const [formState, setFormState] = useState({
    name: '',
    subtitle: '',
    category: 'polo' as CategorySlug,
    price: 1290,
    comparePrice: 1550,
    badge: 'নতুন ড্রপ',
    fabric: '১০০% কম্বেড কটন',
    fit: 'রেগুলার ফিট',
    description: '',
    image: '/images/prod-polo.jpg',
    customImageUrl: '',
    stock: 20,
    sizes: ['S', 'M', 'L', 'XL'] as ProductSize[],
    colors: [
      { name: 'পাইন গ্রিন', hex: '#14332b', image: '/images/prod-polo.jpg' },
      { name: 'ব্ল্যাক', hex: '#1f2421', image: '' },
    ] as ProductColor[],
    hangingRack: true,
    featured: true,
  });

  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#14332b');
  const [newColorImage, setNewColorImage] = useState('');

  const handleAddColorVariant = () => {
    if (!newColorName.trim()) return;
    setFormState((prev) => ({
      ...prev,
      colors: [
        ...prev.colors,
        { name: newColorName.trim(), hex: newColorHex, image: newColorImage.trim() || undefined },
      ],
    }));
    setNewColorName('');
    setNewColorImage('');
  };

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
    const lowStockCount = products.filter((p) => p.stock <= 8).length;
    const customerCount = users.filter((u) => u.role === 'customer').length;
    const avgOrder = validOrders.length ? Math.round(revenue / validOrders.length) : 0;
    return {
      revenue,
      totalOrders: orders.length,
      pendingCount,
      deliveredCount,
      lowStockCount,
      customerCount,
      avgOrder,
    };
  }, [orders, products, users]);

  const openNewProductModal = () => {
    setEditingProduct(null);
    setFormState({
      name: '',
      subtitle: '',
      category: 'polo',
      price: 1290,
      comparePrice: 1590,
      badge: 'নতুন ড্রপ',
      fabric: '১০০% প্রিমিয়াম কটন',
      fit: 'রেগুলার ফিট',
      description: 'আধুনিক ও আরামদায়ক ডিজাইনে তৈরি মেট্রিক্স লাইফস্টাইল কালেকশন।',
      image: '/images/prod-polo.jpg',
      customImageUrl: '',
      stock: 25,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [{ name: 'পাইন গ্রিন', hex: '#14332b', image: '' }],
      hangingRack: true,
      featured: false,
    });
    setNewColorName('');
    setNewColorImage('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    const isPreset = IMAGE_PRESETS.some((x) => x.value === p.image);
    setFormState({
      name: p.name,
      subtitle: p.subtitle,
      category: p.category,
      price: p.price,
      comparePrice: p.comparePrice || 0,
      badge: p.badge || '',
      fabric: p.fabric,
      fit: p.fit,
      description: p.description,
      image: isPreset ? p.image : IMAGE_PRESETS[0].value,
      customImageUrl: isPreset ? '' : p.image,
      stock: p.stock,
      sizes: p.sizes,
      colors: p.colors?.length ? p.colors.map((c) => ({ ...c })) : [{ name: 'স্ট্যান্ডার্ড', hex: '#14332b' }],
      hangingRack: p.hangingRack !== false,
      featured: !!p.featured,
    });
    setNewColorName('');
    setNewColorImage('');
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    const finalImage = formState.customImageUrl.trim() || formState.image;
    const finalColors =
      formState.colors.length > 0
        ? formState.colors
        : [{ name: 'স্ট্যান্ডার্ড', hex: '#14332b' }];
    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        name: formState.name.trim(),
        subtitle: formState.subtitle.trim() || getCategoryLabel(formState.category, lang),
        category: formState.category,
        price: Number(formState.price),
        comparePrice: Number(formState.comparePrice) || undefined,
        badge: formState.badge.trim() || undefined,
        fabric: formState.fabric.trim(),
        fit: formState.fit.trim(),
        description: formState.description.trim(),
        image: finalImage,
        stock: Number(formState.stock),
        sizes: formState.sizes.length ? formState.sizes : ['M', 'L'],
        colors: finalColors,
        hangingRack: formState.hangingRack,
        featured: formState.featured,
      });
    } else {
      onAddProduct({
        id: `mx-p-${Date.now().toString().slice(-4)}`,
        name: formState.name.trim(),
        subtitle: formState.subtitle.trim() || getCategoryLabel(formState.category, lang),
        category: formState.category,
        price: Number(formState.price),
        comparePrice: Number(formState.comparePrice) || undefined,
        badge: formState.badge.trim() || undefined,
        fabric: formState.fabric.trim(),
        fit: formState.fit.trim(),
        description: formState.description.trim(),
        image: finalImage,
        sizes: formState.sizes.length ? formState.sizes : ['M', 'L'],
        colors: finalColors,
        stock: Number(formState.stock),
        hangingRack: formState.hangingRack,
        featured: formState.featured,
        soldCount: 0,
        rating: 5.0,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }
    setProductModalOpen(false);
  };

  const handleQuickStock = (p: Product, delta: number) => {
    onUpdateProduct({ ...p, stock: Math.max(0, p.stock + delta) });
  };

  const toggleSize = (sz: ProductSize) => {
    setFormState((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz) ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
    }));
  };

  const handleAddDropSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dropTitle.trim() || !dropDay.trim()) return;
    onAddDrop({
      id: `dr-${Date.now().toString().slice(-4)}`,
      day: dropDay.trim(),
      month: dropMonth.trim(),
      title: dropTitle.trim(),
      tag: dropTag.trim() || 'নতুন',
      category: dropCat,
      description: dropDesc.trim() || 'মেট্রিক্স লাইফস্টাইলের নতুন আপডেট।',
      image: dropImg,
    });
    setDropDay('');
    setDropTitle('');
    setDropDesc('');
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    if (settings.coupons.some((c) => c.code.toUpperCase() === code)) return;
    const nextCoupon: CouponCode = {
      code,
      percent: Math.min(90, Math.max(1, Number(couponPercent))),
      minOrder: Math.max(0, Number(couponMinOrder)),
      active: true,
    };
    const nextSettings = { ...settings, coupons: [nextCoupon, ...settings.coupons] };
    onUpdateSettings(nextSettings);
    setSettingsDraft(nextSettings);
    setCouponCode('');
  };

  const handleToggleCoupon = (code: string) => {
    const nextSettings = {
      ...settings,
      coupons: settings.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)),
    };
    onUpdateSettings(nextSettings);
    setSettingsDraft(nextSettings);
  };

  const handleDeleteCoupon = (code: string) => {
    const nextSettings = {
      ...settings,
      coupons: settings.coupons.filter((c) => c.code !== code),
    };
    onUpdateSettings(nextSettings);
    setSettingsDraft(nextSettings);
  };

  const handleExportOrdersCSV = () => {
    const headers = ['Order ID', 'Customer', 'Phone', 'City', 'Payment', 'Total (BDT)', 'Status', 'Date'];
    const source = filteredOrders.length ? filteredOrders : orders;
    const rows = source.map((o) => [
      o.id,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.phone,
      `"${o.city}"`,
      o.paymentMethod,
      o.total,
      o.status,
      o.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `metrix-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ ...settingsDraft, coupons: settings.coupons });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  // Must be declared BEFORE any conditional return (Rules of Hooks!)
  const availableOrderMonths = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((o) => {
      if (o.createdAt && o.createdAt.length >= 7) {
        set.add(o.createdAt.slice(0, 7));
      }
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [orders]);

  /* ======================= LOGIN GATE ======================= */
  if (!authed) {
    return (
      <div className="min-h-screen bg-forest-950 bg-dark-grid flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-[28px] shadow-2xl overflow-hidden">
          <div className="bg-forest-900 p-7 text-center text-white">
            <div className="inline-block mb-3">
              <BrandLogo variant="light" />
            </div>
            <h2 className="font-display text-2xl font-bold mt-2">
              {isEn ? 'Admin Control Center' : 'অ্যাডমিন কন্ট্রোল প্যানেল'}
            </h2>
            <p className="text-xs text-canvas-300/75 mt-1">
              {isEn ? 'Manage products, orders, coupons & settings' : 'পণ্য, অর্ডার, কুপন ও স্টোর পরিচালনা করুন'}
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (Date.now() < lockoutUntil) {
                const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
                setLoginError(
                  isEn
                    ? `Too many attempts. Try again in ${secs}s.`
                    : `অনেকবার ভুল চেষ্টা। ${secs} সেকেন্ড পর আবার চেষ্টা করুন।`
                );
                return;
              }
              const matchedAdmin = users.find(
                (u) =>
                  u.role === 'admin' &&
                  u.email.toLowerCase() === email.trim().toLowerCase()
              );
              const ok = matchedAdmin
                ? await verifyPassword(password, matchedAdmin.password)
                : false;
              if (!matchedAdmin || !ok) {
                const nextAttempts = loginAttempts + 1;
                setLoginAttempts(nextAttempts);
                if (nextAttempts >= 5) {
                  setLockoutUntil(Date.now() + 30000);
                  setLoginAttempts(0);
                  setLoginError(
                    isEn
                      ? 'Locked for 30 seconds due to 5 failed attempts.'
                      : '৫ বার ভুল পাসওয়ার্ডের কারণে ৩০ সেকেন্ডের জন্য লক করা হয়েছে।'
                  );
                } else {
                  setLoginError(
                    isEn
                      ? 'Invalid admin email or password.'
                      : 'সঠিক অ্যাডমিন ইমেইল অথবা পাসওয়ার্ড দিন।'
                  );
                }
                return;
              }
              setLoginAttempts(0);
              setLoginError('');
              createLocalSession(matchedAdmin);
              setAuthed(true);
            }}
            className="p-7 space-y-4"
          >
            {loginError && (
              <div className="px-3.5 py-2.5 rounded-xl bg-crimson-500/10 border border-crimson-500/30 text-crimson-600 text-xs font-medium">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">
                {isEn ? 'Email' : 'ইমেইল'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-11 px-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">
                {isEn ? 'Password' : 'পাসওয়ার্ড'}
              </label>
              <div className="relative">
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-4 pr-11 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((prev) => !prev)}
                  aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600/70 hover:text-forest-900 p-1"
                >
                  {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="bg-canvas-100 rounded-xl p-3 text-xs text-forest-700 flex items-center gap-2">
              <Lock className="h-4 w-4 text-gold-600 shrink-0" />
              <span>
                {isEn
                  ? 'Protected admin access (5 failed attempts lock for 30s).'
                  : 'সুরক্ষিত অ্যাডমিন লগইন (৫ বার ভুল পাসওয়ার্ডে ৩০ সেকেন্ড লক)।'}
              </span>
            </div>
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-base transition-colors"
            >
              {isEn ? 'Enter Dashboard' : 'ড্যাশবোর্ডে প্রবেশ করুন'}
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2 text-xs text-forest-600 hover:text-crimson-600 inline-flex items-center justify-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isEn ? 'Back to Storefront' : 'স্টোরফ্রন্টে ফিরে যান'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      getCategoryLabel(p.category, lang).toLowerCase().includes(q)
    );
  });

  const formatMonthLabel = (ym: string) => {
    const [year, month] = ym.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    if (isEn) {
      return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    const bnMonths = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
    ];
    return `${bnMonths[Number(month) - 1] || month} ${toBnNumber(year)}`;
  };

  const filteredOrders = orders.filter((o) => {
    const stMatch = orderFilter === 'all' || o.status === orderFilter;
    const monthMatch = orderMonthFilter === 'all' || (o.createdAt || '').startsWith(orderMonthFilter);
    const q = orderSearch.trim().toLowerCase();
    const textMatch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q);
    return stMatch && monthMatch && textMatch;
  });

  const filteredOrdersRevenue = filteredOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const filteredCustomers = users
    .filter((u) => u.role === 'customer')
    .filter((u) => {
      const q = customerSearch.trim().toLowerCase();
      const textMatch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q);
      if (!textMatch) return false;

      const custOrders = orders.filter(
        (o) =>
          o.userId === u.id || o.phone.replace(/\D/g, '') === u.phone.replace(/\D/g, '')
      );

      // Product filter
      if (leadProductFilter !== 'all') {
        const bought = custOrders.some((o) =>
          o.items.some((it) => it.productId === leadProductFilter)
        );
        if (!bought) return false;
      }

      // Period filter (default: 'day' / আজকের)
      if (leadPeriodFilter !== 'all') {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const refDates = [u.createdAt, ...custOrders.map((o) => o.createdAt)].filter(Boolean);
        const matchesPeriod = refDates.some((dStr) => {
          const ts = new Date(dStr).getTime();
          if (Number.isNaN(ts)) return false;
          if (leadPeriodFilter === 'day') return ts >= todayStart;
          if (leadPeriodFilter === 'week') return ts >= now.getTime() - 7 * 86400000;
          if (leadPeriodFilter === 'month') {
            const d = new Date(ts);
            return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
          }
          if (leadPeriodFilter === 'year') {
            return new Date(ts).getFullYear() === now.getFullYear();
          }
          return true;
        });
        if (!matchesPeriod) return false;
      }

      return true;
    });

  const categoryRevenue = Object.entries(
    products.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.soldCount * p.price;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCatRev = Math.max(...categoryRevenue.map((c) => c[1]), 1);

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: isEn ? 'Overview' : 'ওভারভিউ', icon: LayoutDashboard },
    { id: 'products', label: isEn ? 'Products' : 'পণ্যসমূহ', icon: Package, badge: products.length },
    { id: 'orders', label: isEn ? 'Orders' : 'অর্ডারসমূহ', icon: ShoppingCart, badge: orders.length },
    { id: 'customers', label: isEn ? 'Customers' : 'গ্রাহকসমূহ', icon: Users, badge: stats.customerCount },
    {
      id: 'admins',
      label: isEn ? 'Admins & Team' : 'অ্যাডমিন ও টিম',
      icon: Lock,
      badge: users.filter((u) => u.role === 'admin' || u.role === 'staff').length,
    },
    { id: 'emails', label: isEn ? 'Email Center' : 'ইমেইল সেন্টার', icon: Mail },
    { id: 'coupons', label: isEn ? 'Coupons & Offers' : 'কুপন ও অফার', icon: Tag, badge: settings.coupons.length },
    { id: 'slider', label: isEn ? 'Hero Slider' : 'হিরো স্লাইডার', icon: ImageIcon, badge: heroSlides.length },
    { id: 'popup', label: isEn ? 'Popup Control' : 'পপ-আপ কন্ট্রোল', icon: MessageSquare },
    { id: 'content', label: isEn ? 'Guides & Lookbook' : 'গাইড ও লুকবুক', icon: BookOpen },
    { id: 'navtags', label: isEn ? 'Nav & Tags' : 'নেভিগেশন ও ট্যাগ', icon: Tag },
    { id: 'drops', label: isEn ? 'Drops & Events' : 'ড্রপ ও ইভেন্ট', icon: Calendar, badge: drops.length },
    { id: 'settings', label: isEn ? 'Store Settings' : 'স্টোর সেটিংস', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-canvas-100 flex flex-col lg:flex-row">
      {/* Dark Pine Sidebar (Fixed on desktop, sticky top bar on mobile) */}
      <aside className="w-full lg:w-[270px] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:h-screen sticky top-0 z-30 bg-forest-900 text-white shrink-0 flex flex-col shadow-lg">
        <div className="px-5 py-4 lg:py-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div>
            <BrandLogo variant="light" compact />
            <p className="text-[11px] text-gold-300/80 mt-1.5 lg:mt-2">
              {isEn ? 'Admin Control Center' : 'অ্যাডমিন কন্ট্রোল সেন্টার'}
            </p>
          </div>
          <button
            onClick={onToggleLang}
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-gold-400 hover:text-forest-950 text-[11px] font-bold transition-colors"
          >
            {isEn ? 'বাংলা' : 'EN'}
          </button>
        </div>

        <nav className="p-2.5 lg:p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto lg:flex-1 no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-display font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-gold-400 text-forest-950 shadow-sm'
                      : 'text-canvas-200/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-bold ${
                        active ? 'bg-forest-950/15 text-forest-950' : 'bg-white/10 text-gold-300'
                      }`}
                    >
                      {isEn ? item.badge : toBnNumber(item.badge)}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>

        <div className="p-4 border-t border-white/10 hidden lg:flex flex-col gap-2 shrink-0 bg-forest-950/30">
          <button
            onClick={onExitAdmin}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gold-300 font-display font-bold text-sm transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            {isEn ? 'View Live Store' : 'লাইভ স্টোর দেখুন'}
          </button>
          <button
            onClick={() => setAuthed(false)}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs text-canvas-300/70 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {isEn ? 'Sign Out' : 'লগআউট'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 lg:ml-[270px] p-4 sm:p-8 overflow-x-hidden">
        {/* Admin Top Notification & Sound Bar */}
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-canvas-200/80">
          <div className="flex items-center gap-2">
            <button
              onClick={onExitAdmin}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 bg-white px-3 py-1.5 rounded-full border border-canvas-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> {isEn ? 'Store' : 'স্টোর'}
            </button>
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-forest-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {isEn ? 'Live Dashboard Active' : 'লাইভ ড্যাশবোর্ড চালু আছে'}
            </span>
          </div>

          <div className="flex items-center gap-2 relative">
            {/* Test Notification Sound */}
            <button
              type="button"
              onClick={onTestSound}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-canvas-200 hover:border-forest-900 text-xs font-bold text-forest-800 transition-colors"
              title={isEn ? 'Test Notification Sound' : 'নোটিফিকেশন সাউন্ড টেস্ট করুন'}
            >
              <Volume2 className="h-3.5 w-3.5 text-gold-600" />
              {isEn ? 'Test Sound' : 'সাউন্ড টেস্ট'}
            </button>

            {/* Mute/Unmute Sound Toggle */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle Sound"
              title={soundEnabled ? (isEn ? 'Mute sound' : 'সাউন্ড বন্ধ করুন') : (isEn ? 'Enable sound' : 'সাউন্ড চালু করুন')}
              className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors ${
                soundEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-canvas-100 border-canvas-300 text-forest-600'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Notification Bell + Unread Badge */}
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative h-9 w-9 rounded-full bg-forest-900 text-gold-300 hover:bg-forest-800 flex items-center justify-center shadow-sm transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson-500 text-white text-[10px] font-sans font-bold flex items-center justify-center border-2 border-canvas-100">
                  {isEn ? unreadNotifCount : toBnNumber(unreadNotifCount)}
                </span>
              )}
            </button>

            <button
              onClick={() => setAuthed(false)}
              className="lg:hidden text-xs text-crimson-600 font-bold ml-1"
            >
              {isEn ? 'Logout' : 'লগআউট'}
            </button>

            {/* Notifications Dropdown Panel */}
            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-white rounded-2xl border border-canvas-200 shadow-2xl overflow-hidden animate-megamenu">
                <div className="px-4 py-3 bg-forest-900 text-white flex items-center justify-between">
                  <span className="font-display font-bold text-sm">
                    {isEn
                      ? `Notifications (${unreadNotifCount} new)`
                      : `নোটিফিকেশন (${toBnNumber(unreadNotifCount)}টি নতুন)`}
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    {notifications.length > 0 && (
                      <>
                        <button
                          onClick={onMarkAllNotificationsRead}
                          className="text-gold-300 hover:underline font-bold"
                        >
                          {isEn ? 'Mark all read' : 'সব পড়া হয়েছে'}
                        </button>
                        <span className="opacity-40">|</span>
                        <button
                          onClick={onClearNotifications}
                          className="text-canvas-300 hover:text-crimson-400"
                        >
                          {isEn ? 'Clear' : 'ক্লিয়ার'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-canvas-100">
                  {notifications.length === 0 ? (
                    <div className="py-10 px-4 text-center text-xs text-forest-600">
                      {isEn
                        ? 'No new order or lead notifications yet.'
                        : 'এখনো কোনো নতুন অর্ডার বা লিডের নোটিফিকেশন আসেনি।'}
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onMarkNotificationRead(n.id);
                          setTab(n.type === 'order' ? 'orders' : 'customers');
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-canvas-50 transition-colors ${
                          !n.read ? 'bg-gold-400/10' : 'bg-white'
                        }`}
                      >
                        <span
                          className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                            n.type === 'order'
                              ? 'bg-crimson-500/15 text-crimson-600'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {n.type === 'order' ? (
                            <ShoppingCart className="h-4 w-4" />
                          ) : (
                            <Users className="h-4 w-4" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display font-bold text-xs text-forest-900 truncate">
                              {n.title}
                            </p>
                            {!n.read && (
                              <span className="h-2 w-2 rounded-full bg-crimson-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-forest-600 truncate mt-0.5">
                            {n.message}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== OVERVIEW ===================== */}
        {tab === 'overview' && (
          <div className="space-y-6 animate-hero-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Dashboard Overview' : 'ড্যাশবোর্ড ওভারভিউ'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Full real-time control of Metrix Lifestyle'
                    : 'মেট্রিক্স লাইফস্টাইলের সম্পূর্ণ লাইভ বিক্রয় ও অর্ডার সারসংক্ষেপ'}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleExportOrdersCSV}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-canvas-300 hover:border-forest-900 text-forest-900 font-display font-bold text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isEn ? 'Export CSV' : 'CSV এক্সপোর্ট'}
                </button>
                <button
                  onClick={openNewProductModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm"
                >
                  <Plus className="h-4 w-4" />
                  {isEn ? 'Add Product' : 'নতুন পণ্য যোগ'}
                </button>
              </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-forest-900 to-forest-800 text-white rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-canvas-300/80">
                    {isEn ? 'Total Revenue' : 'মোট বিক্রয় (রেভিনিউ)'}
                  </span>
                  <TrendingUp className="h-4 w-4 text-gold-400" />
                </div>
                <p className="font-display text-3xl font-bold text-gold-300">
                  {formatTaka(stats.revenue)}
                </p>
                <p className="text-[11px] text-emerald-300 mt-1">
                  {isEn ? `Avg order: ` : 'গড় অর্ডার: '}
                  {formatTaka(stats.avgOrder)}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-canvas-200 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-forest-600">{isEn ? 'Total Orders' : 'মোট অর্ডার'}</span>
                  <ShoppingCart className="h-4 w-4 text-forest-700" />
                </div>
                <p className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? stats.totalOrders : toBnNumber(stats.totalOrders)}
                </p>
                <p className="text-[11px] text-gold-600 mt-1">
                  {isEn ? `Pending: ${stats.pendingCount}` : `পেন্ডিং: ${toBnNumber(stats.pendingCount)} টি`}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-canvas-200 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-forest-600">{isEn ? 'Customers' : 'নিবন্ধিত গ্রাহক'}</span>
                  <Users className="h-4 w-4 text-forest-700" />
                </div>
                <p className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? stats.customerCount : toBnNumber(stats.customerCount)}
                </p>
                <p className="text-[11px] text-forest-600/80 mt-1">
                  {isEn ? `Active products: ${products.length}` : `সক্রিয় পণ্য: ${toBnNumber(products.length)} টি`}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-canvas-200 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-forest-600">{isEn ? 'Low Stock Alerts' : 'লো স্টক অ্যালার্ট'}</span>
                  <AlertTriangle className="h-4 w-4 text-crimson-500" />
                </div>
                <p className="font-display text-3xl font-bold text-crimson-600">
                  {isEn ? stats.lowStockCount : toBnNumber(stats.lowStockCount)}
                </p>
                <p className="text-[11px] text-forest-600/80 mt-1">
                  {isEn ? '8 or fewer items left' : '৮টির কম স্টক রয়েছে'}
                </p>
              </div>
            </div>

            {/* Order Status Breakdown Strip */}
            <div className="bg-white rounded-2xl border border-canvas-200 p-5 shadow-card">
              <h3 className="font-display text-lg font-bold text-forest-900 mb-3">
                {isEn ? 'Order Status Breakdown' : 'অর্ডার স্ট্যাটাস বিভাজন'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((st) => {
                  const count = orders.filter((o) => o.status === st).length;
                  return (
                    <button
                      key={st}
                      onClick={() => {
                        setOrderFilter(st);
                        setTab('orders');
                      }}
                      className={`p-3 rounded-xl border text-left hover:shadow-sm transition-all ${ORDER_STATUS_META[st].badgeClass}`}
                    >
                      <p className="text-[11px] font-bold opacity-85">{ORDER_STATUS_META[st].label}</p>
                      <p className="font-display text-2xl font-bold mt-0.5">
                        {isEn ? count : toBnNumber(count)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chart + Recent Orders */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-5 bg-white rounded-2xl p-6 border border-canvas-200 shadow-card">
                <h3 className="font-display text-xl font-bold text-forest-900 mb-5">
                  {isEn ? 'Sales by Category' : 'ক্যাটাগরি অনুযায়ী বিক্রয়'}
                </h3>
                <div className="space-y-4">
                  {categoryRevenue.map(([cat, val]) => {
                    const pct = Math.max(8, Math.round((val / maxCatRev) * 100));
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="font-medium text-forest-900">{getCategoryLabel(cat, lang)}</span>
                          <span className="font-display font-bold text-crimson-600">{formatTaka(val)}</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-canvas-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-forest-900 to-gold-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="xl:col-span-7 bg-white rounded-2xl p-6 border border-canvas-200 shadow-card overflow-x-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-bold text-forest-900">
                    {isEn ? 'Recent Orders' : 'সাম্প্রতিক অর্ডার'}
                  </h3>
                  <button
                    onClick={() => setTab('orders')}
                    className="text-xs font-bold text-crimson-600 hover:underline"
                  >
                    {isEn ? 'View All →' : 'সব দেখুন →'}
                  </button>
                </div>
                <table className="w-full text-sm text-left min-w-[460px]">
                  <thead className="text-xs text-forest-600 border-b border-canvas-200">
                    <tr>
                      <th className="pb-2.5">{isEn ? 'ID' : 'আইডি'}</th>
                      <th className="pb-2.5">{isEn ? 'Customer' : 'গ্রাহক'}</th>
                      <th className="pb-2.5">{isEn ? 'Total' : 'মোট'}</th>
                      <th className="pb-2.5">{isEn ? 'Status' : 'অবস্থা'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-canvas-100">
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id} className="hover:bg-canvas-50">
                        <td className="py-3 font-bold text-forest-900">{o.id}</td>
                        <td className="py-3">
                          <p className="font-medium text-forest-900">{o.customerName}</p>
                          <p className="text-[11px] text-forest-600">{o.city}</p>
                        </td>
                        <td className="py-3 font-display font-bold text-crimson-600">{formatTaka(o.total)}</td>
                        <td className="py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${ORDER_STATUS_META[o.status].badgeClass}`}
                          >
                            {ORDER_STATUS_META[o.status].label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================== PRODUCTS CRUD ===================== */}
        {tab === 'products' && (
          <div className="space-y-5 animate-hero-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Products Manager' : 'পণ্য ব্যবস্থাপনা'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Add, edit, adjust stock, or toggle products on the storefront hanger rack'
                    : 'এখানে যেকোনো পরিবর্তন সাথে সাথে মূল ওয়েবসাইটে আপডেট হবে'}
                </p>
              </div>
              <button
                onClick={openNewProductModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
              >
                <Plus className="h-4 w-4" /> {isEn ? 'Add Product' : 'নতুন পণ্য যোগ'}
              </button>
            </div>

            <div className="relative max-w-sm">
              <Search className="h-4 w-4 text-forest-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder={isEn ? 'Search products...' : 'পণ্য খুঁজুন...'}
                className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>

            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[760px]">
                <thead className="bg-canvas-100 text-xs font-display font-bold text-forest-900 border-b border-canvas-200">
                  <tr>
                    <th className="py-3.5 px-4">{isEn ? 'Product' : 'পণ্য'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Category' : 'ক্যাটাগরি'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Price' : 'মূল্য'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Quick Stock' : 'স্টক'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Hanger' : 'হ্যাংগার'}</th>
                    <th className="py-3.5 px-4 text-right">{isEn ? 'Actions' : 'অ্যাকশন'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-canvas-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-canvas-50">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-12 w-10 rounded-lg object-cover border border-canvas-200 shrink-0"
                        />
                        <div>
                          <p className="font-display font-bold text-base text-forest-900">{p.name}</p>
                          <p className="text-[11px] text-forest-600">{p.subtitle}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">{getCategoryLabel(p.category, lang)}</td>
                      <td className="py-3 px-4 font-display font-bold text-crimson-600">
                        {formatTaka(p.price)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 bg-canvas-100 rounded-full p-0.5 border border-canvas-200">
                          <button
                            onClick={() => handleQuickStock(p, -1)}
                            className="h-6 w-6 rounded-full hover:bg-white flex items-center justify-center"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            className={`px-2 text-xs font-bold ${
                              p.stock <= 8 ? 'text-crimson-600' : 'text-emerald-700'
                            }`}
                          >
                            {isEn ? p.stock : toBnNumber(p.stock)}
                          </span>
                          <button
                            onClick={() => handleQuickStock(p, 1)}
                            className="h-6 w-6 rounded-full hover:bg-white flex items-center justify-center"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() =>
                            onUpdateProduct({ ...p, hangingRack: p.hangingRack === false })
                          }
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            p.hangingRack !== false
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-canvas-100 text-forest-600'
                          }`}
                        >
                          {p.hangingRack !== false ? (isEn ? 'Shown' : '✓ যুক্ত') : isEn ? 'Hidden' : 'বন্ধ'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => openEditProductModal(p)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => requestDelete(p.name, () => onDeleteProduct(p.id))}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-100 hover:bg-crimson-500 hover:text-white transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================== ORDERS ===================== */}
        {tab === 'orders' && (
          <div className="space-y-5 animate-hero-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Orders Manager' : 'অর্ডার ব্যবস্থাপনা'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn ? 'Search, update status, print invoices & export CSV' : 'কাস্টমার অর্ডারের অবস্থা আপডেট, প্রিন্ট ও এক্সপোর্ট করুন'}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                <button
                  onClick={() =>
                    setBulkEmailStage(orderFilter === 'all' ? 'pending' : orderFilter)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-xs transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  {orderFilter === 'all'
                    ? isEn
                      ? `Bulk Email Pending (${orders.filter((o) => o.status === 'pending').length})`
                      : `সব পেন্ডিং-কে ১-ক্লিক ইমেইল (${toBnNumber(
                          orders.filter((o) => o.status === 'pending').length
                        )})`
                    : isEn
                    ? `Bulk Email ${getOrderStatusLabel(orderFilter, 'en')}`
                    : `সব ${getOrderStatusLabel(orderFilter, 'bn')}-কে ইমেইল`}
                </button>
                <button
                  onClick={handleExportOrdersCSV}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900 text-gold-300 font-display font-bold text-xs"
                >
                  <Download className="h-4 w-4" />
                  {isEn ? 'Export Orders CSV' : 'অর্ডার CSV ডাউনলোড'}
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setOrderFilter(st)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
                        orderFilter === st
                          ? 'bg-forest-900 text-gold-300'
                          : 'bg-white border border-canvas-200 text-forest-700'
                      }`}
                    >
                      {st === 'all' ? (isEn ? 'All' : 'সব অর্ডার') : ORDER_STATUS_META[st].label}
                    </button>
                  )
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={orderMonthFilter}
                  onChange={(e) => setOrderMonthFilter(e.target.value)}
                  className="h-9 px-3.5 rounded-full bg-white border border-canvas-300 text-xs font-bold text-forest-900 focus:outline-none focus:border-forest-900"
                >
                  <option value="all">{isEn ? 'All Months' : 'সব মাস'}</option>
                  {availableOrderMonths.map((ym) => (
                    <option key={ym} value={ym}>
                      {formatMonthLabel(ym)}
                    </option>
                  ))}
                </select>
                <div className="relative w-full sm:w-56">
                  <Search className="h-4 w-4 text-forest-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={isEn ? 'Search ID / phone...' : 'আইডি বা ফোন খুঁজুন...'}
                    className="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-canvas-300 text-xs focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>
            </div>

            {orderMonthFilter !== 'all' && (
              <div className="bg-forest-900 text-white rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  <strong className="text-gold-300">{formatMonthLabel(orderMonthFilter)}</strong> —{' '}
                  {isEn
                    ? `${filteredOrders.length} orders found`
                    : `${toBnNumber(filteredOrders.length)}টি অর্ডার পাওয়া গেছে`}
                </span>
                <span className="font-display font-bold text-sm text-gold-300">
                  {isEn ? 'Revenue: ' : 'মোট বিক্রয়: '}
                  {formatTaka(filteredOrdersRevenue, lang)}
                </span>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[760px]">
                <thead className="bg-canvas-100 text-xs font-display font-bold text-forest-900 border-b border-canvas-200">
                  <tr>
                    <th className="py-3.5 px-4">{isEn ? 'Order ID' : 'আইডি'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Customer & Phone' : 'গ্রাহক ও ফোন'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Payment' : 'পেমেন্ট'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Total' : 'মোট বিল'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Status' : 'স্ট্যাটাস'}</th>
                    <th className="py-3.5 px-4 text-right">{isEn ? 'Actions' : 'অ্যাকশন'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-canvas-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-canvas-50">
                      <td className="py-3 px-4 font-bold text-forest-900">{order.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-forest-900">{order.customerName}</p>
                        <p className="text-[11px] text-forest-600">
                          {order.phone} · {order.city}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs uppercase font-bold text-forest-700">
                        {order.paymentMethod === 'cod'
                          ? 'COD'
                          : order.paymentMethod === 'bkash'
                          ? 'bKash'
                          : 'Nagad'}
                      </td>
                      <td className="py-3 px-4 font-display font-bold text-crimson-600">
                        {formatTaka(order.total)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`h-8 px-2.5 rounded-full border text-xs font-bold focus:outline-none ${ORDER_STATUS_META[order.status].badgeClass}`}
                        >
                          <option value="pending">পেন্ডিং</option>
                          <option value="confirmed">কনফার্মড</option>
                          <option value="shipped">শিপড</option>
                          <option value="delivered">ডেলিভারড</option>
                          <option value="cancelled">বাতিল</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setEmailModalOrder(order)}
                          title={isEn ? 'Send confirmation email' : 'কনফার্মেশন ইমেইল পাঠান'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                            order.confirmationEmailSent
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gold-400/25 hover:bg-gold-400 text-forest-950'
                          }`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                          {order.confirmationEmailSent
                            ? isEn
                              ? 'Sent'
                              : 'পাঠানো হয়েছে'
                            : isEn
                            ? 'Email'
                            : 'ইমেইল'}
                        </button>
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 text-xs font-bold transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" /> {isEn ? 'View' : 'দেখুন'}
                        </button>
                        <button
                          onClick={() =>
                            requestDelete(`Order #${order.id}`, () => onDeleteOrder(order.id))
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-canvas-100 hover:bg-crimson-500 hover:text-white transition-colors"
                          title={isEn ? 'Delete order' : 'অর্ডার মুছুন'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================== CUSTOMERS ===================== */}
        {tab === 'customers' && (
          <div className="space-y-5 animate-hero-up">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Leads & Customers Directory' : 'গ্রাহক ও লিড তালিকা'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Click any lead to view full profile, devices & order history'
                    : 'যেকোনো লিডে ক্লিক করে সম্পূর্ণ তথ্য, ঠিকানা ও অর্ডার ইতিহাস দেখুন'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={leadProductFilter}
                  onChange={(e) => setLeadProductFilter(e.target.value)}
                  className="h-10 px-3 rounded-full bg-white border border-canvas-300 text-xs font-bold text-forest-900 focus:outline-none focus:border-forest-900"
                >
                  <option value="all">{isEn ? 'All Products' : 'সব পণ্য'}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <div className="relative w-full sm:w-56">
                  <Search className="h-4 w-4 text-forest-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder={isEn ? 'Search lead...' : 'লিড খুঁজুন...'}
                    className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>
            </div>

            {/* Period Filter Bar (Default: Day!) */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-canvas-200 p-3 shadow-sm">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'day', label: isEn ? 'Today (Day)' : 'আজ (দিন)' },
                    { id: 'week', label: isEn ? 'This Week' : 'সপ্তাহ' },
                    { id: 'month', label: isEn ? 'This Month' : 'মাস' },
                    { id: 'year', label: isEn ? 'This Year' : 'বছর' },
                    { id: 'all', label: isEn ? 'All Time' : 'সব' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLeadPeriodFilter(p.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
                      leadPeriodFilter === p.id
                        ? 'bg-forest-900 text-gold-300'
                        : 'bg-canvas-100 text-forest-700 hover:bg-canvas-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-forest-700 px-2">
                {isEn
                  ? `${filteredCustomers.length} lead(s) found`
                  : `মোট ${toBnNumber(filteredCustomers.length)} জন লিড`}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card overflow-x-auto">
              {filteredCustomers.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-2">
                  <p className="font-display font-bold text-lg text-forest-900">
                    {isEn ? 'No leads match this filter' : 'এই ফিল্টারে কোনো লিড পাওয়া যায়নি'}
                  </p>
                  <p className="text-xs text-forest-600">
                    {isEn
                      ? 'Default filter is Today (Day). Switch to Week / Month / All to see older leads.'
                      : 'ডিফল্ট ফিল্টার "আজ (দিন)" চালু আছে। পুরোনো লিড দেখতে সপ্তাহ/মাস/সব সিলেক্ট করুন।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLeadPeriodFilter('all');
                      setLeadProductFilter('all');
                      setCustomerSearch('');
                    }}
                    className="mt-2 px-4 py-2 rounded-full bg-gold-400 text-forest-950 font-display font-bold text-xs"
                  >
                    {isEn ? 'Show All Leads' : 'সব লিড দেখুন'}
                  </button>
                </div>
              ) : (
              <table className="w-full text-sm text-left min-w-[680px]">
                <thead className="bg-canvas-100 text-xs font-display font-bold text-forest-900 border-b border-canvas-200">
                  <tr>
                    <th className="py-3.5 px-4">{isEn ? 'Customer' : 'গ্রাহক'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Email & Phone' : 'ইমেইল ও ফোন'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'City' : 'শহর'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Orders' : 'অর্ডার সংখ্যা'}</th>
                    <th className="py-3.5 px-4">{isEn ? 'Total Spent' : 'মোট খরচ'}</th>
                    <th className="py-3.5 px-4 text-right">{isEn ? 'Action' : 'অ্যাকশন'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-canvas-100">
                  {filteredCustomers.map((customer) => {
                    const custOrders = orders.filter(
                      (o) =>
                        o.userId === customer.id ||
                        o.phone.replace(/\D/g, '') === customer.phone.replace(/\D/g, '')
                    );
                    const totalSpent = custOrders
                      .filter((o) => o.status !== 'cancelled')
                      .reduce((s, o) => s + o.total, 0);
                    return (
                      <tr
                        key={customer.id}
                        onClick={() => setSelectedLead(customer)}
                        className="hover:bg-canvas-50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-forest-900 text-gold-300 font-display font-bold flex items-center justify-center shrink-0">
                            {customer.name.slice(0, 1)}
                          </div>
                          <div>
                            <p className="font-display font-bold text-forest-900">{customer.name}</p>
                            <p className="text-[11px] text-forest-600">{customer.createdAt}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-forest-900">{customer.email}</p>
                          <p className="text-[11px] text-forest-600">{customer.phone}</p>
                        </td>
                        <td className="py-3 px-4 text-forest-800">{customer.city}</td>
                        <td className="py-3 px-4 font-bold text-forest-900">
                          {isEn ? custOrders.length : toBnNumber(custOrders.length)}
                        </td>
                        <td className="py-3 px-4 font-display font-bold text-crimson-600">
                          {formatTaka(totalSpent, lang)}
                        </td>
                        <td
                          className="py-3 px-4 text-right space-x-1 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setSelectedLead(customer)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 transition-colors"
                            title={isEn ? 'View Lead Details' : 'বিস্তারিত দেখুন'}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              requestDelete(customer.name, () => onDeleteUser(customer.id))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-100 hover:bg-crimson-500 hover:text-white transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              )}
            </div>
          </div>
        )}

        {/* ===================== MULTIPLE ADMINS & TEAM SETTINGS ===================== */}
        {tab === 'admins' && (
          <div className="space-y-6 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Multiple Admin & Staff Settings' : 'মাল্টিপল অ্যাডমিন ও টিম সেটিংস'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn
                  ? 'Add multiple admins/staff, control module permissions, block access & reset passwords'
                  : 'একাধিক অ্যাডমিন বা স্টাফ যোগ করুন, পারমিশন দিন, অ্যাক্সেস চালু/বন্ধ ও পাসওয়ার্ড রিসেট করুন'}
              </p>
            </div>

            {/* Add New Admin / Staff Form */}
            <form
              onSubmit={handleAddAdminAccount}
              className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-forest-900">
                  {isEn ? 'Add New Admin / Staff' : 'নতুন অ্যাডমিন / স্টাফ যোগ করুন'}
                </h3>
                {adminTeamMsg && (
                  <span className="text-xs font-bold text-emerald-700">{adminTeamMsg}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder={isEn ? 'Full Name *' : 'পূর্ণ নাম *'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Enter email *"
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  value={newAdminPhone}
                  onChange={(e) => setNewAdminPhone(e.target.value)}
                  placeholder={isEn ? 'Phone' : 'মোবাইল নম্বর'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  type="password"
                  required
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  placeholder={isEn ? 'Password (min 6) *' : 'পাসওয়ার্ড (৬+ অক্ষর) *'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value as 'admin' | 'staff')}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm font-bold"
                >
                  <option value="admin">{isEn ? 'Full Admin' : 'ফুল অ্যাডমিন'}</option>
                  <option value="staff">{isEn ? 'Staff (Limited)' : 'স্টাফ (সীমিত)'}</option>
                </select>
              </div>

              {newAdminRole === 'staff' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-forest-700 mr-1">
                    {isEn ? 'Access:' : 'পারমিশন:'}
                  </span>
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked = newAdminPerms.includes(perm.id);
                    return (
                      <button
                        key={perm.id}
                        type="button"
                        onClick={() =>
                          setNewAdminPerms((prev) =>
                            checked ? prev.filter((x) => x !== perm.id) : [...prev, perm.id]
                          )
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                          checked
                            ? 'bg-forest-900 border-forest-900 text-gold-300'
                            : 'bg-canvas-100 border-canvas-300 text-forest-700'
                        }`}
                      >
                        {checked ? '✓ ' : ''}
                        {isEn ? perm.labelEn : perm.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
              >
                + {isEn ? 'Create Account' : 'অ্যাডমিন / স্টাফ যুক্ত করুন'}
              </button>
            </form>

            {/* Existing Admins & Staff List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {users
                .filter((u) => u.role === 'admin' || u.role === 'staff')
                .map((member) => {
                  const totalAdmins = users.filter((u) => u.role === 'admin').length;
                  const canDelete = !(member.role === 'admin' && totalAdmins <= 1);
                  const memberPerms = member.permissions || ALL_PERMISSIONS.map((p) => p.id);
                  return (
                    <div
                      key={member.id}
                      className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-11 w-11 rounded-xl bg-forest-900 text-gold-300 font-display font-bold text-lg flex items-center justify-center shrink-0">
                            {member.name.slice(0, 1)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-bold text-lg text-forest-900 truncate">
                              {member.name}
                            </p>
                            <p className="text-xs text-forest-600 truncate">{member.email}</p>
                            {member.phone && (
                              <p className="text-[11px] text-forest-600/80">{member.phone}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              member.role === 'admin'
                                ? 'bg-gold-400/25 text-gold-600 border border-gold-400/40'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {member.role}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateUser({ ...member, active: member.active === false })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              member.active !== false
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-crimson-500/10 text-crimson-600 border border-crimson-500/30'
                            }`}
                          >
                            {member.active !== false
                              ? isEn
                                ? 'Active'
                                : 'সক্রিয়'
                              : isEn
                              ? 'Blocked'
                              : 'ব্লকড'}
                          </button>
                        </div>
                      </div>

                      {/* Role & Permissions Controls */}
                      <div className="space-y-2 pt-2 border-t border-canvas-100">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-forest-700">
                            {isEn ? 'Role:' : 'পদবী:'}
                          </span>
                          <select
                            value={member.role}
                            onChange={(e) =>
                              onUpdateUser({
                                ...member,
                                role: e.target.value as 'admin' | 'staff',
                              })
                            }
                            className="h-8 px-2.5 rounded-lg border border-canvas-300 text-xs font-bold bg-white"
                          >
                            <option value="admin">{isEn ? 'Full Admin' : 'ফুল অ্যাডমিন'}</option>
                            <option value="staff">{isEn ? 'Staff' : 'স্টাফ'}</option>
                          </select>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {ALL_PERMISSIONS.map((perm) => {
                            const has = member.role === 'admin' || memberPerms.includes(perm.id);
                            return (
                              <button
                                key={perm.id}
                                type="button"
                                disabled={member.role === 'admin'}
                                onClick={() => {
                                  const next = has
                                    ? memberPerms.filter((x) => x !== perm.id)
                                    : [...memberPerms, perm.id];
                                  onUpdateUser({ ...member, permissions: next });
                                }}
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  has
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-canvas-100 border-canvas-200 text-forest-600/70'
                                }`}
                              >
                                {has ? '✓ ' : ''}
                                {isEn ? perm.labelEn : perm.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-canvas-100">
                        <button
                          type="button"
                          onClick={() => {
                            setAdminResetTarget(member);
                            setAdminResetPass('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 text-xs font-bold transition-colors"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          {isEn ? 'Reset Password' : 'পাসওয়ার্ড পরিবর্তন'}
                        </button>

                        <button
                          type="button"
                          disabled={!canDelete}
                          onClick={() =>
                            requestDelete(member.name, () => onDeleteUser(member.id))
                          }
                          title={
                            canDelete
                              ? isEn
                                ? 'Delete Account'
                                : 'অ্যাকাউন্ট মুছুন'
                              : isEn
                              ? 'Cannot delete the last admin'
                              : 'শেষ অ্যাডমিন মুছা যাবে না'
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-100 hover:bg-crimson-500 hover:text-white disabled:opacity-30 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ===================== GOHIGHLEVEL-STYLE EMAIL CENTER ===================== */}
        {tab === 'emails' && (
          <div className="space-y-6 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Email Automation Center' : 'ইমেইল অটোমেশন সেন্টার'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn
                  ? 'Set sender identity, customize per-stage templates, and send 1-click bulk emails'
                  : 'কোন ইমেইল ও নামে মেইল যাবে তা ঠিক করুন, প্রতিটি স্ট্যাটাসের আলাদা টেমপ্লেট সেট করুন এবং ১-ক্লিকে সবাইকে পাঠান'}
              </p>
            </div>

            {/* 1. Sender Identity Profile */}
            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-forest-900">
                {isEn ? 'Sender Profile (From Identity)' : 'প্রেরকের পরিচয় (From Name & Email)'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'From Name' : 'প্রেরকের নাম (From Name)'}
                  </label>
                  <input
                    value={settingsDraft.emailSenderName ?? settings.emailSenderName ?? 'Metrix Lifestyle'}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, emailSenderName: e.target.value })
                    }
                    placeholder="Metrix Lifestyle"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'From Email Address' : 'প্রেরকের ইমেইল (From Email)'}
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.emailSenderAddress ?? settings.emailSenderAddress ?? settings.email}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, emailSenderAddress: e.target.value })
                    }
                    placeholder="Enter your email"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Reply-To Email' : 'রিপ্লাই-টু ইমেইল'}
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.emailReplyTo ?? settings.emailReplyTo ?? settings.email}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, emailReplyTo: e.target.value })
                    }
                    placeholder="Enter your email"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({
                      ...settings,
                      emailSenderName: settingsDraft.emailSenderName ?? settings.emailSenderName,
                      emailSenderAddress: settingsDraft.emailSenderAddress ?? settings.emailSenderAddress,
                      emailReplyTo: settingsDraft.emailReplyTo ?? settings.emailReplyTo,
                      emailTemplates: settingsDraft.emailTemplates ?? settings.emailTemplates,
                    });
                    setEmailSavedNotice(true);
                    setTimeout(() => setEmailSavedNotice(false), 2400);
                  }}
                  className="px-5 py-2 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-xs transition-colors"
                >
                  {isEn ? 'Save Email Settings' : 'ইমেইল সেটিংস সংরক্ষণ করুন'}
                </button>
                {emailSavedNotice && (
                  <span className="text-xs font-bold text-emerald-700">✓ {isEn ? 'Saved!' : 'সংরক্ষিত!'}</span>
                )}
              </div>
            </div>

            {/* 2. 1-Click Bulk Send Cards by Status */}
            <div>
              <h3 className="font-display text-lg font-bold text-forest-900 mb-3">
                {isEn ? '1-Click Bulk Email by Order Stage' : 'স্ট্যাটাস অনুযায়ী ১-ক্লিকে বাল্ক ইমেইল পাঠান'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                  (stage) => {
                    const count = orders.filter((o) => o.status === stage).length;
                    const emailCount = orders.filter(
                      (o) => o.status === stage && getOrderRecipientEmail(o)
                    ).length;
                    return (
                      <div
                        key={stage}
                        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${ORDER_STATUS_META[stage].badgeClass}`}
                      >
                        <div>
                          <p className="text-xs font-bold">{getOrderStatusLabel(stage, lang)}</p>
                          <p className="font-display text-2xl font-bold mt-0.5">
                            {isEn ? count : toBnNumber(count)}
                          </p>
                          <p className="text-[10px] opacity-80">
                            {isEn ? `${emailCount} with email` : `${toBnNumber(emailCount)} জনের ইমেইল আছে`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setBulkEmailStage(stage)}
                          disabled={count === 0}
                          className="w-full py-2 rounded-full bg-forest-900 hover:bg-crimson-500 disabled:opacity-40 text-gold-300 hover:text-white font-display font-bold text-[11px] inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Send className="h-3 w-3" />
                          {isEn ? 'Send All' : 'সবাইকে পাঠান'}
                        </button>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* 3. Per-Stage Email Template Editor */}
            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-forest-900">
                  {isEn ? 'Customize Email Templates per Stage' : 'প্রতিটি স্ট্যাটাসের আলাদা ইমেইল টেমপ্লেট'}
                </h3>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setEditingTemplateStage(st)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                          editingTemplateStage === st
                            ? 'bg-forest-900 text-gold-300'
                            : 'bg-canvas-100 text-forest-700'
                        }`}
                      >
                        {getOrderStatusLabel(st, lang)}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="text-[11px] text-forest-600 bg-canvas-100 rounded-xl px-3.5 py-2">
                <strong>{isEn ? 'Merge Variables:' : 'ডায়নামিক ট্যাগ:'}</strong>{' '}
                <code>{'{{name}}'}</code>, <code>{'{{order_id}}'}</code>, <code>{'{{total}}'}</code>,{' '}
                <code>{'{{items}}'}</code>, <code>{'{{address}}'}</code>, <code>{'{{city}}'}</code>,{' '}
                <code>{'{{phone}}'}</code>, <code>{'{{sender_name}}'}</code>
              </div>

              {(() => {
                const currentTpl =
                  settingsDraft.emailTemplates?.[editingTemplateStage] ||
                  getStageTemplate(editingTemplateStage);
                const updateTpl = (field: 'subject' | 'body', value: string) => {
                  const base = settingsDraft.emailTemplates || settings.emailTemplates || ({} as Record<OrderStatus, { subject: string; body: string }>);
                  setSettingsDraft({
                    ...settingsDraft,
                    emailTemplates: {
                      ...base,
                      [editingTemplateStage]: {
                        ...currentTpl,
                        [field]: value,
                      },
                    },
                  });
                };
                return (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-forest-900 mb-1">
                        {isEn ? 'Subject Line' : 'ইমেইল সাবজেক্ট'}
                      </label>
                      <input
                        value={currentTpl.subject}
                        onChange={(e) => updateTpl('subject', e.target.value)}
                        className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-forest-900 mb-1">
                        {isEn ? 'Email Body' : 'ইমেইল মেসেজ'}
                      </label>
                      <textarea
                        rows={7}
                        value={currentTpl.body}
                        onChange={(e) => updateTpl('body', e.target.value)}
                        className="w-full p-3 rounded-xl border border-canvas-300 text-sm leading-relaxed"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings({
                          ...settings,
                          emailSenderName: settingsDraft.emailSenderName ?? settings.emailSenderName,
                          emailSenderAddress: settingsDraft.emailSenderAddress ?? settings.emailSenderAddress,
                          emailReplyTo: settingsDraft.emailReplyTo ?? settings.emailReplyTo,
                          emailTemplates: settingsDraft.emailTemplates ?? settings.emailTemplates,
                        });
                        setEmailSavedNotice(true);
                        setTimeout(() => setEmailSavedNotice(false), 2400);
                      }}
                      className="px-6 py-2.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-xs"
                    >
                      {isEn ? 'Save Stage Template' : 'এই স্ট্যাটাসের টেমপ্লেট সেভ করুন'}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ===================== COUPONS MANAGER ===================== */}
        {tab === 'coupons' && (
          <div className="space-y-6 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Coupons & Promo Codes' : 'কুপন ও প্রোমো কোড'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn ? 'Create discount codes used live in checkout' : 'চেকআউটে ব্যবহারযোগ্য ডিসকাউন্ট কোড তৈরি ও নিয়ন্ত্রণ করুন'}
              </p>
            </div>

            <form
              onSubmit={handleAddCoupon}
              className="bg-white rounded-2xl border border-canvas-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  {isEn ? 'Code' : 'কোড'}
                </label>
                <input
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="EID20"
                  className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  {isEn ? 'Discount (%)' : 'ছাড় (%)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={couponPercent}
                  onChange={(e) => setCouponPercent(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  {isEn ? 'Min Order (৳)' : 'ন্যূনতম অর্ডার (৳)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={couponMinOrder}
                  onChange={(e) => setCouponMinOrder(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
              >
                + {isEn ? 'Add Coupon' : 'কুপন যোগ করুন'}
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {settings.coupons.map((c) => (
                <div
                  key={c.code}
                  className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-xl font-bold text-forest-900">{c.code}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-canvas-200 text-forest-600'
                        }`}
                      >
                        {c.active ? (isEn ? 'Active' : 'চালু') : isEn ? 'Paused' : 'বন্ধ'}
                      </span>
                    </div>
                    <p className="text-xs text-crimson-600 font-bold mt-1">
                      {isEn ? `${c.percent}% OFF` : `${toBnNumber(c.percent)}% ছাড়`} ·{' '}
                      {isEn ? 'Min ' : 'ন্যূনতম '}
                      {formatTaka(c.minOrder)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleCoupon(c.code)}
                      className="px-3 py-1.5 rounded-full bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 text-xs font-bold transition-colors"
                    >
                      {c.active ? (isEn ? 'Pause' : 'বন্ধ') : isEn ? 'Enable' : 'চালু'}
                    </button>
                    <button
                      onClick={() =>
                        requestDelete(`Coupon ${c.code}`, () => handleDeleteCoupon(c.code))
                      }
                      className="h-8 w-8 rounded-full hover:bg-crimson-500/10 text-crimson-600 flex items-center justify-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== HERO SLIDER CONTROL ===================== */}
        {tab === 'slider' && (
          <div className="space-y-6 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Hero & Runway Combo Control' : 'হিরো ও রানওয়ে কম্বো কন্ট্রোল'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn
                  ? 'Manage all 360° Runway Combo models, images, discounts, and interactive product pins'
                  : '৩৬০° রানওয়ে কম্বো মডেল, ছবি, ডিসকাউন্ট ও পিন পজিশন এখান থেকে নিয়ন্ত্রণ করুন'}
              </p>
            </div>

            <RunwayLooksAdminPanel
              looks={runwayLooks}
              products={products}
              lang={lang}
              onUpdateLooks={onUpdateRunwayLooks}
            />

            {/* Live Overlay Darkness Control with Explicit Save Button */}
            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-base text-forest-900">
                  {isEn ? 'Hero / Header Overlay Opacity' : 'হিরো / হেডার ওভারলে অপাসিটি'}
                </h3>
                <p className="text-xs text-forest-600">
                  {isEn
                    ? 'Lower value = brighter image, higher value = darker overlay behind text'
                    : 'কম মান = ছবি বেশি উজ্জ্বল দেখাবে, বেশি মান = লেখার পেছনে ওভারলে গাঢ় হবে'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={overlayDraft}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setOverlayDraft(val);
                    onUpdateSettings({
                      ...settings,
                      heroOverlayOpacity: val,
                    });
                  }}
                  className="w-40 sm:w-52 accent-forest-900 cursor-pointer"
                />
                <span className="min-w-[46px] text-center px-2.5 py-1 rounded-full bg-forest-900 text-gold-300 text-xs font-bold">
                  {overlayDraft}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({
                      ...settings,
                      heroOverlayOpacity: overlayDraft,
                    });
                    setOverlaySaved(true);
                    setTimeout(() => setOverlaySaved(false), 2200);
                  }}
                  className="px-4 py-1.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-xs transition-colors"
                >
                  {overlaySaved
                    ? isEn
                      ? '✓ Saved!'
                      : '✓ সংরক্ষিত!'
                    : isEn
                    ? 'Save'
                    : 'সেভ করুন'}
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddSlide}
              className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-3"
            >
              <h3 className="font-display font-bold text-base text-forest-900">
                {isEn ? 'Add New Slide' : 'নতুন স্লাইড যোগ করুন'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder={isEn ? 'Main Headline *' : 'মূল শিরোনাম *'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  value={slideHighlight}
                  onChange={(e) => setSlideHighlight(e.target.value)}
                  placeholder={isEn ? 'Highlighted word (Red)' : 'হাইলাইট শব্দ (লাল)'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  value={slideEyebrow}
                  onChange={(e) => setSlideEyebrow(e.target.value)}
                  placeholder={isEn ? 'Top Eyebrow Text' : 'উপরের ছোট টেক্সট'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={slideImage}
                  onChange={(e) => setSlideImage(e.target.value)}
                  className="h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  value={slideCustomUrl}
                  onChange={(e) => setSlideCustomUrl(e.target.value)}
                  placeholder={isEn ? 'Or Custom Image URL' : 'অথবা কাস্টম ইমেজ URL'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <label className="h-10 px-3 rounded-xl border border-dashed border-forest-900/40 bg-canvas-50 hover:bg-canvas-100 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-crimson-500" />
                  {isEn ? 'Upload WebP' : 'ছবি আপলোড (WebP)'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleWebPUpload(e.target.files?.[0], (url) => setSlideCustomUrl(url), 1600)
                    }
                  />
                </label>
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
                >
                  + {isEn ? 'Add Slide' : 'স্লাইড যোগ'}
                </button>
              </div>
              {webpStatus && (
                <p className="text-xs font-bold text-emerald-700">{webpStatus}</p>
              )}
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {heroSlides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="bg-white rounded-2xl border border-canvas-200 shadow-card overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 bg-forest-900">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        slide.active
                          ? 'bg-emerald-500 text-white'
                          : 'bg-canvas-300 text-forest-900'
                      }`}
                    >
                      {slide.active ? (isEn ? 'Active' : 'চালু') : isEn ? 'Hidden' : 'বন্ধ'}
                    </span>
                    <span className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-forest-950/70 text-gold-300 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-bold text-forest-600 mb-0.5">
                          {isEn ? 'Top Badge Text (Eyebrow)' : 'উপরের ব্যাজ টেক্সট'}
                        </label>
                        <input
                          value={slide.eyebrow}
                          onChange={(e) =>
                            onUpdateHeroSlides(
                              heroSlides.map((s) =>
                                s.id === slide.id ? { ...s, eyebrow: e.target.value } : s
                              )
                            )
                          }
                          className="w-full h-8 px-2.5 rounded-lg border border-canvas-300 text-xs text-forest-900 focus:outline-none focus:border-forest-900"
                        />
                      </div>
                      <h4 className="font-display font-bold text-lg text-forest-900">
                        {slide.title}{' '}
                        <span className="text-crimson-600">{slide.highlight}</span>
                      </h4>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-canvas-100">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveSlide(idx, -1)}
                          disabled={idx === 0}
                          className="h-7 w-7 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 disabled:opacity-40 flex items-center justify-center"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveSlide(idx, 1)}
                          disabled={idx === heroSlides.length - 1}
                          className="h-7 w-7 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 disabled:opacity-40 flex items-center justify-center"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleSlide(slide.id)}
                          className="px-3 py-1 rounded-full bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 text-[11px] font-bold"
                        >
                          {slide.active ? (isEn ? 'Hide' : 'বন্ধ') : isEn ? 'Show' : 'চালু'}
                        </button>
                        <button
                          onClick={() =>
                            requestDelete(slide.title, () => handleDeleteSlide(slide.id))
                          }
                          disabled={heroSlides.length <= 1}
                          className="h-7 w-7 rounded-full hover:bg-crimson-500/10 text-crimson-600 disabled:opacity-30 flex items-center justify-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== POPUP CONTROL ===================== */}
        {tab === 'popup' && (
          <form onSubmit={handleSavePopup} className="max-w-3xl space-y-5 animate-hero-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Popup Offer Control' : 'পপ-আপ কন্ট্রোল'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Control the promotional popup modal shown to visitors'
                    : 'ভিজিটরদের জন্য দেখানো অফার পপ-আপ চালু/বন্ধ ও কাস্টমাইজ করুন'}
                </p>
              </div>
              <button
                type="button"
                onClick={onPreviewPopup}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-xs self-start sm:self-auto"
              >
                <Eye className="h-4 w-4" />
                {isEn ? 'Preview Popup' : 'প্রিভিউ দেখুন'}
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-canvas-100">
                <label className="inline-flex items-center gap-2.5 cursor-pointer font-display font-bold text-forest-900">
                  <input
                    type="checkbox"
                    checked={popupDraft.enabled}
                    onChange={(e) => setPopupDraft({ ...popupDraft, enabled: e.target.checked })}
                    className="h-4 w-4 accent-emerald-600 rounded"
                  />
                  {isEn ? 'Enable Promotional Popup' : 'পপ-আপ চালু রাখুন'}
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-forest-700">
                  <input
                    type="checkbox"
                    checked={popupDraft.showOncePerSession}
                    onChange={(e) =>
                      setPopupDraft({ ...popupDraft, showOncePerSession: e.target.checked })
                    }
                    className="accent-forest-900 rounded"
                  />
                  {isEn ? 'Show once per visit session' : 'এক ভিজিটে একবারই দেখাবে'}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Title (Bangla)' : 'শিরোনাম (বাংলা)'}
                  </label>
                  <input
                    value={popupDraft.title}
                    onChange={(e) => setPopupDraft({ ...popupDraft, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Title (English)' : 'শিরোনাম (English)'}
                  </label>
                  <input
                    value={popupDraft.titleEn}
                    onChange={(e) => setPopupDraft({ ...popupDraft, titleEn: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Description (Bangla)' : 'বিবরণ (বাংলা)'}
                  </label>
                  <textarea
                    rows={2}
                    value={popupDraft.description}
                    onChange={(e) => setPopupDraft({ ...popupDraft, description: e.target.value })}
                    className="w-full p-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Description (English)' : 'বিবরণ (English)'}
                  </label>
                  <textarea
                    rows={2}
                    value={popupDraft.descriptionEn}
                    onChange={(e) =>
                      setPopupDraft({ ...popupDraft, descriptionEn: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Promo Code' : 'প্রোমো কোড'}
                  </label>
                  <input
                    value={popupDraft.couponCode}
                    onChange={(e) =>
                      setPopupDraft({ ...popupDraft, couponCode: e.target.value.toUpperCase() })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Delay (Seconds)' : 'কত সেকেন্ড পর দেখাবে'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={popupDraft.delaySeconds}
                    onChange={(e) =>
                      setPopupDraft({ ...popupDraft, delaySeconds: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Image URL / Preset' : 'ছবি নির্বাচন'}
                  </label>
                  <select
                    value={popupDraft.image}
                    onChange={(e) => setPopupDraft({ ...popupDraft, image: e.target.value })}
                    className="w-full h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                  >
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.value} value={img.value}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
                >
                  {isEn ? 'Save Popup Settings' : 'পপ-আপ সেটিংস সংরক্ষণ'}
                </button>
                {popupSaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {isEn ? 'Saved!' : 'সংরক্ষিত হয়েছে!'}
                  </span>
                )}
              </div>
            </div>
          </form>
        )}

        {/* ===================== CONTENT CONTROL (GUIDES & LOOKBOOK) ===================== */}
        {tab === 'content' && (
          <div className="space-y-8 animate-hero-up">
            {/* Section 1: কেনার আগে জানুন */}
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Guides ("Know Before You Buy")' : 'কেনার আগে জানুন (গাইড ও প্রশ্নোত্তর)'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'The first guide appears as the large left featured image on homepage'
                    : 'প্রথম গাইডটি হোমপেজের বামদিকের বড় ফিচার ছবি হিসেবে দেখাবে'}
                </p>
              </div>

              <form
                onSubmit={handleAddGuide}
                className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={guideTitle}
                    onChange={(e) => setGuideTitle(e.target.value)}
                    placeholder={isEn ? 'Question / Guide Title *' : 'প্রশ্ন বা গাইডের শিরোনাম *'}
                    className="sm:col-span-2 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                  <input
                    value={guideTag}
                    onChange={(e) => setGuideTag(e.target.value)}
                    placeholder={isEn ? 'Tag' : 'ট্যাগ (যেমন: ফ্যাব্রিক)'}
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <textarea
                  rows={4}
                  value={guideContent}
                  onChange={(e) => setGuideContent(e.target.value)}
                  placeholder={isEn ? 'Full detailed answer / article content...' : 'প্রশ্নের বিস্তারিত উত্তর / বিবরণ লিখুন...'}
                  className="w-full p-3 rounded-xl border border-canvas-300 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    value={guideImage}
                    onChange={(e) => setGuideImage(e.target.value)}
                    className="h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={guideCustomUrl}
                    onChange={(e) => setGuideCustomUrl(e.target.value)}
                    placeholder={isEn ? 'Or Custom Image URL' : 'অথবা কাস্টম ছবির URL'}
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                  <label className="h-10 px-3 rounded-xl border border-dashed border-forest-900/40 bg-canvas-50 hover:bg-canvas-100 text-forest-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-crimson-500" />
                    {isEn ? 'Upload WebP' : 'ছবি (WebP)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleWebPUpload(e.target.files?.[0], (url) => setGuideCustomUrl(url), 1200)
                      }
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm"
                  >
                    {editingGuideId
                      ? isEn
                        ? 'Update Guide'
                        : 'আপডেট করুন'
                      : `+ ${isEn ? 'Add Guide' : 'গাইড যোগ'}`}
                  </button>
                </div>
                {editingGuideId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGuideId(null);
                      setGuideTitle('');
                      setGuideCustomUrl('');
                      setGuideContent('');
                    }}
                    className="text-xs text-crimson-600 font-bold hover:underline"
                  >
                    {isEn ? 'Cancel Editing' : 'এডিট বাতিল করুন'}
                  </button>
                )}
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {styleGuides.map((g, idx) => (
                  <div
                    key={g.id}
                    className="bg-white rounded-2xl border border-canvas-200 p-3.5 flex items-start gap-3"
                  >
                    <img
                      src={g.image}
                      alt={g.title}
                      className="h-16 w-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {idx === 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-gold-400 text-forest-950 text-[10px] font-bold">
                            {isEn ? 'Left Featured' : 'বাম ফিচার'}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleMakeGuideFeatured(g.id)}
                            className="px-2 py-0.5 rounded-full bg-canvas-100 hover:bg-gold-400 text-forest-700 hover:text-forest-950 text-[10px] font-bold transition-colors"
                          >
                            {isEn ? 'Make Left Featured' : 'বামে ফিচার করুন'}
                          </button>
                        )}
                        <span className="text-[11px] text-crimson-600 font-bold">{g.tag}</span>
                      </div>
                      <p className="font-display font-bold text-sm text-forest-900 truncate mt-0.5">
                        {g.title}
                      </p>
                      <p className="text-xs text-forest-600 line-clamp-1">{g.content}</p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        onClick={() => handleEditGuide(g)}
                        className="h-7 w-7 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 flex items-center justify-center"
                        title={isEn ? 'Edit' : 'এডিট'}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          requestDelete(g.title, () =>
                            onUpdateStyleGuides(styleGuides.filter((x) => x.id !== g.id))
                          )
                        }
                        disabled={styleGuides.length <= 1}
                        className="h-7 w-7 rounded-lg hover:bg-crimson-500/10 text-crimson-600 disabled:opacity-30 flex items-center justify-center"
                        title={isEn ? 'Delete' : 'মুছুন'}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: একটা স্টাইল কাহিনী (Lookbook) */}
            <div className="space-y-4 pt-6 border-t border-canvas-200">
              <div>
                <h2 className="font-display text-2xl font-bold text-forest-900">
                  {isEn ? 'Lookbook Stories ("A Style Story")' : 'একটা স্টাইল কাহিনী (লুকবুক)'}
                </h2>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Manage stories shown in the dark lookbook section'
                    : 'ডার্ক লুকবুক সেকশনের গল্প ও ছবি এখান থেকে নিয়ন্ত্রণ করুন'}
                </p>
              </div>

              <form
                onSubmit={handleAddStory}
                className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    placeholder={isEn ? 'Story Title *' : 'কাহিনীর শিরোনাম *'}
                    className="sm:col-span-2 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                  <input
                    value={storyDate}
                    onChange={(e) => setStoryDate(e.target.value)}
                    placeholder={isEn ? 'Date' : 'তারিখ/মাস'}
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={storySubtitle}
                  onChange={(e) => setStorySubtitle(e.target.value)}
                  placeholder={isEn ? 'Story summary...' : 'কাহিনীর সংক্ষিপ্ত বিবরণ...'}
                  className="w-full p-3 rounded-xl border border-canvas-300 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    value={storyImage}
                    onChange={(e) => setStoryImage(e.target.value)}
                    className="h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={storyCustomUrl}
                    onChange={(e) => setStoryCustomUrl(e.target.value)}
                    placeholder={isEn ? 'Or Custom Image URL' : 'অথবা কাস্টম ছবির URL'}
                    className="sm:col-span-2 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm"
                  >
                    + {isEn ? 'Add Story' : 'কাহিনী যোগ করুন'}
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lookbookStories.map((st) => (
                  <div
                    key={st.id}
                    className="bg-white rounded-2xl border border-canvas-200 p-3.5 flex items-center gap-3"
                  >
                    <img
                      src={st.image}
                      alt={st.title}
                      className="h-16 w-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-base text-forest-900 truncate">
                        {st.title}
                      </p>
                      <p className="text-[11px] text-crimson-600">{st.date} · {st.author}</p>
                      <p className="text-xs text-forest-600 line-clamp-1">{st.subtitle}</p>
                    </div>
                    <button
                      onClick={() =>
                        requestDelete(st.title, () =>
                          onUpdateLookbookStories(lookbookStories.filter((x) => x.id !== st.id))
                        )
                      }
                      disabled={lookbookStories.length <= 1}
                      className="h-8 w-8 rounded-lg hover:bg-crimson-500/10 text-crimson-600 disabled:opacity-30 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== NAVIGATION & TAGS CONTROL ===================== */}
        {tab === 'navtags' && (
          <div className="space-y-8 animate-hero-up">
            {/* Navigation Manager */}
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-forest-900">
                  {isEn ? 'Navigation Menu Control' : 'নেভিগেশন মেনু কন্ট্রোল'}
                </h1>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Rename, reorder, hide, add or remove header menu links live'
                    : 'হেডার মেনুর নাম পরিবর্তন, উপরে-নিচে সাজানো, চালু/বন্ধ ও নতুন লিংক যোগ করুন'}
                </p>
              </div>

              <form
                onSubmit={handleAddNavItem}
                className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  value={newNavLabel}
                  onChange={(e) => setNewNavLabel(e.target.value)}
                  placeholder={isEn ? 'Label (BN) *' : 'নাম (বাংলা) *'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <input
                  value={newNavLabelEn}
                  onChange={(e) => setNewNavLabelEn(e.target.value)}
                  placeholder={isEn ? 'Label (EN)' : 'নাম (English)'}
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <select
                  value={newNavType}
                  onChange={(e) => setNewNavType(e.target.value as any)}
                  className="h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                >
                  <option value="shop">{isEn ? 'Shop Category' : 'শপ ক্যাটাগরি'}</option>
                  <option value="section">{isEn ? 'Page Section' : 'পেজ সেকশন'}</option>
                  <option value="url">{isEn ? 'External Link' : 'বাইরের লিংক'}</option>
                </select>
                <input
                  value={newNavTarget}
                  onChange={(e) => setNewNavTarget(e.target.value)}
                  placeholder={
                    newNavType === 'url'
                      ? 'https://...'
                      : newNavType === 'section'
                      ? 'lookbook / drops / guides'
                      : 'polo / tshirt / all'
                  }
                  className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm"
                >
                  + {isEn ? 'Add Link' : 'লিংক যোগ'}
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-canvas-200 shadow-card divide-y divide-canvas-100">
                {currentNavItems.map((nav, idx) => (
                  <div
                    key={nav.id}
                    className="p-3.5 flex flex-wrap items-center gap-2.5"
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveNav(idx, -1)}
                        disabled={idx === 0}
                        className="h-7 w-7 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 disabled:opacity-30 flex items-center justify-center"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveNav(idx, 1)}
                        disabled={idx === currentNavItems.length - 1}
                        className="h-7 w-7 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 disabled:opacity-30 flex items-center justify-center"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      value={nav.label}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          navItems: currentNavItems.map((x) =>
                            x.id === nav.id ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                      className="w-36 h-8 px-2.5 rounded-lg border border-canvas-300 text-xs font-bold"
                    />
                    <input
                      value={nav.labelEn}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          navItems: currentNavItems.map((x) =>
                            x.id === nav.id ? { ...x, labelEn: e.target.value } : x
                          ),
                        })
                      }
                      className="w-36 h-8 px-2.5 rounded-lg border border-canvas-300 text-xs"
                    />
                    <span className="px-2 py-0.5 rounded-full bg-canvas-100 text-[10px] font-bold text-forest-700 uppercase">
                      {nav.type}: {nav.target}
                    </span>
                    <div className="ml-auto flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            navItems: currentNavItems.map((x) =>
                              x.id === nav.id ? { ...x, visible: !x.visible } : x
                            ),
                          })
                        }
                        className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-colors ${
                          nav.visible
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-canvas-200 text-forest-600'
                        }`}
                      >
                        {nav.visible ? (isEn ? 'Shown' : 'চালু') : isEn ? 'Hidden' : 'বন্ধ'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Explicit Save & Database Sync Button (No Direct Delete!) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-forest-600">
                  {isEn
                    ? 'Tip: Toggle any menu item Hidden/Shown instead of deleting, then click Save to update.'
                    : 'টিপস: মেনু মুছে ফেলার বদলে চালু/বন্ধ করে নিচের সেভ বাটনে ক্লিক করে ডাটাবেস আপডেট করুন।'}
                </p>
                <div className="flex items-center gap-3">
                  {navSavedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      {isEn ? 'Navigation saved & updated!' : 'নেভিগেশন সেভ ও আপডেট হয়েছে!'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const updatedSettings = { ...settings, navItems: currentNavItems };
                      onUpdateSettings(updatedSettings);
                      // Production sync directly to PostgreSQL API
                      const apiBase = ((import.meta as any).env?.VITE_API_URL || '').replace(/\/$/, '');
                      const endpoint = apiBase ? `${apiBase}/api/settings` : '/api/settings';
                      fetch(endpoint, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updatedSettings),
                      }).catch(() => {});
                      setNavSavedNotice(true);
                      setTimeout(() => setNavSavedNotice(false), 3000);
                    }}
                    className="px-6 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors shadow-sm"
                  >
                    {isEn ? 'Save Navigation' : 'নেভিগেশন সেভ করুন'}
                  </button>
                </div>
              </div>
            </div>

            {/* Product Tags / Badges Manager */}
            <div className="space-y-4 pt-6 border-t border-canvas-200">
              <div>
                <h2 className="font-display text-2xl font-bold text-forest-900">
                  {isEn ? 'Product Tags & Badges Control' : 'ট্যাগ ও ব্যাজ কন্ট্রোল'}
                </h2>
                <p className="text-sm text-forest-600">
                  {isEn
                    ? 'Manage reusable tags/badges used across products'
                    : 'পণ্য ও কার্ডে ব্যবহৃত ব্যাজ/ট্যাগগুলো এখান থেকে তৈরি বা মুছে ফেলুন'}
                </p>
              </div>

              <form onSubmit={handleAddTag} className="flex gap-2 max-w-md">
                <input
                  required
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder={isEn ? 'New tag (e.g. Flash Sale)' : 'নতুন ট্যাগ (যেমন: ঈদ স্পেশাল)'}
                  className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-canvas-300 text-sm"
                />
                <button
                  type="submit"
                  className="px-5 h-10 rounded-xl bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm"
                >
                  + {isEn ? 'Add' : 'যোগ'}
                </button>
              </form>

              <div className="flex flex-wrap gap-2.5">
                {currentTags.map((tag) => (
                  <div
                    key={tag}
                    className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full bg-white border border-canvas-200 shadow-sm text-xs font-bold text-forest-900"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() =>
                        requestDelete(`Tag "${tag}"`, () =>
                          onUpdateSettings({
                            ...settings,
                            availableTags: currentTags.filter((t) => t !== tag),
                          })
                        )
                      }
                      className="h-6 w-6 rounded-full hover:bg-crimson-500/15 text-crimson-600 flex items-center justify-center"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================== DROPS & EVENTS ===================== */}
        {tab === 'drops' && (
          <div className="space-y-6 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Drops & Events' : 'ড্রপ ও ইভেন্ট'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn ? 'Manage the upcoming calendar shown on homepage' : 'হোমপেজের আসন্ন ড্রপ ক্যালেন্ডার আপডেট করুন'}
              </p>
            </div>

            <form
              onSubmit={handleAddDropSubmit}
              className="bg-white rounded-2xl border border-canvas-200 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
            >
              <input
                required
                value={dropDay}
                onChange={(e) => setDropDay(e.target.value)}
                placeholder={isEn ? 'Day (e.g. 12)' : 'তারিখ (যেমন: ১২)'}
                className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
              <input
                value={dropMonth}
                onChange={(e) => setDropMonth(e.target.value)}
                placeholder={isEn ? 'Month' : 'মাস'}
                className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
              <input
                required
                value={dropTitle}
                onChange={(e) => setDropTitle(e.target.value)}
                placeholder={isEn ? 'Event Title' : 'ইভেন্টের শিরোনাম'}
                className="lg:col-span-2 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
              <select
                value={dropCat}
                onChange={(e) => setDropCat(e.target.value as any)}
                className="h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              >
                <option value="collection">{isEn ? 'New Drop' : 'নতুন ড্রপ'}</option>
                <option value="offer">{isEn ? 'Offer' : 'অফার'}</option>
                <option value="popup">{isEn ? 'Pop-up' : 'পপ-আপ'}</option>
              </select>
              <button
                type="submit"
                className="h-10 rounded-xl bg-forest-900 text-gold-300 font-display font-bold text-sm"
              >
                + {isEn ? 'Add' : 'যুক্ত করুন'}
              </button>
              <input
                value={dropDesc}
                onChange={(e) => setDropDesc(e.target.value)}
                placeholder={isEn ? 'Short description...' : 'সংক্ষিপ্ত বিবরণ...'}
                className="sm:col-span-2 lg:col-span-4 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
              <select
                value={dropImg}
                onChange={(e) => setDropImg(e.target.value)}
                className="sm:col-span-2 h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              >
                {IMAGE_PRESETS.map((img) => (
                  <option key={img.value} value={img.value}>
                    {img.label}
                  </option>
                ))}
              </select>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {drops.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-2xl border border-canvas-200 p-4 flex items-center gap-3.5"
                >
                  <img src={d.image} alt={d.title} className="h-16 w-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-crimson-600">
                      {d.day} {d.month}
                    </p>
                    <p className="font-display font-bold text-base text-forest-900 truncate">{d.title}</p>
                  </div>
                  <button
                    onClick={() => requestDelete(d.title, () => onDeleteDrop(d.id))}
                    className="h-8 w-8 rounded-lg hover:bg-crimson-500/10 text-crimson-600 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== SETTINGS ===================== */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-5 animate-hero-up">
            <div>
              <h1 className="font-display text-3xl font-bold text-forest-900">
                {isEn ? 'Store Settings & Content' : 'স্টোর সেটিংস ও লোকেশন'}
              </h1>
              <p className="text-sm text-forest-600">
                {isEn
                  ? 'Edit contact details, Google Maps link, delivery charges & brand info'
                  : 'যোগাযোগ, গুগল ম্যাপ লিংক, ডেলিভারি চার্জ ও ব্র্যান্ড তথ্য পরিবর্তন করুন'}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-canvas-200 p-6 space-y-4 shadow-card">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Brand Name' : 'ব্র্যান্ডের নাম'}
                  </label>
                  <input
                    value={settingsDraft.brandName}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Hotline Numbers' : 'হটলাইন নম্বর'}
                  </label>
                  <input
                    value={settingsDraft.phone}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Email' : 'ইমেইল'}
                  </label>
                  <input
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Facebook Page URL' : 'ফেসবুক পেজ লিংক'}
                  </label>
                  <input
                    value={settingsDraft.facebookUrl}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })}
                    placeholder="https://www.facebook.com/..."
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              {/* Extra Social Media Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Instagram URL' : 'ইনস্টাগ্রাম লিংক'}
                  </label>
                  <input
                    value={settingsDraft.instagramUrl || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })}
                    placeholder="https://instagram.com/..."
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'YouTube Channel URL' : 'ইউটিউব লিংক'}
                  </label>
                  <input
                    value={settingsDraft.youtubeUrl || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, youtubeUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'WhatsApp Link' : 'হোয়াটসঅ্যাপ লিংক'}
                  </label>
                  <input
                    value={settingsDraft.whatsappUrl || ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappUrl: e.target.value })}
                    placeholder="https://wa.me/8801..."
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Store Address' : 'দোকানের ঠিকানা'}
                  </label>
                  <input
                    value={settingsDraft.address}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Google Maps URL' : 'গুগল ম্যাপস লিংক'}
                  </label>
                  <input
                    value={settingsDraft.mapUrl}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, mapUrl: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-canvas-100">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Inside Dhaka (৳)' : 'ঢাকায় ডেলিভারি (৳)'}
                  </label>
                  <input
                    type="number"
                    value={settingsDraft.dhakaDelivery}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, dhakaDelivery: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Outside Dhaka (৳)' : 'ঢাকার বাইরে (৳)'}
                  </label>
                  <input
                    type="number"
                    value={settingsDraft.outsideDelivery}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, outsideDelivery: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>

              {/* Editable Size Chart Control */}
              <div className="pt-4 border-t border-canvas-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base text-forest-900">
                    {isEn ? 'Size Chart Control' : 'সাইজ চার্ট কন্ট্রোল'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const current: SizeChartRow[] = settingsDraft.sizeChart || [
                        { size: 'S', chest: '৩৮ ইঞ্চি', length: '২৭ ইঞ্চি', shoulder: '১৭ ইঞ্চি' },
                        { size: 'M', chest: '৪০ ইঞ্চি', length: '২৮ ইঞ্চি', shoulder: '১৮ ইঞ্চি' },
                        { size: 'L', chest: '৪২ ইঞ্চি', length: '২৯ ইঞ্চি', shoulder: '১৯ ইঞ্চি' },
                        { size: 'XL', chest: '৪৪ ইঞ্চি', length: '৩০ ইঞ্চি', shoulder: '২০ ইঞ্চি' },
                        { size: 'XXL', chest: '৪৬ ইঞ্চি', length: '৩১ ইঞ্চি', shoulder: '২১ ইঞ্চি' },
                      ];
                      setSettingsDraft({
                        ...settingsDraft,
                        sizeChart: [
                          ...current,
                          { size: '3XL', chest: '৪৮ ইঞ্চি', length: '৩২ ইঞ্চি', shoulder: '২২ ইঞ্চি' },
                        ],
                      });
                    }}
                    className="px-3 py-1 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-xs font-bold transition-colors"
                  >
                    + {isEn ? 'Add Size' : 'সাইজ যোগ'}
                  </button>
                </div>

                <div className="space-y-2">
                  {(
                    settingsDraft.sizeChart || [
                      { size: 'S', chest: '৩৮ ইঞ্চি', length: '২৭ ইঞ্চি', shoulder: '১৭ ইঞ্চি' },
                      { size: 'M', chest: '৪০ ইঞ্চি', length: '২৮ ইঞ্চি', shoulder: '১৮ ইঞ্চি' },
                      { size: 'L', chest: '৪২ ইঞ্চি', length: '২৯ ইঞ্চি', shoulder: '১৯ ইঞ্চি' },
                      { size: 'XL', chest: '৪৪ ইঞ্চি', length: '৩০ ইঞ্চি', shoulder: '২০ ইঞ্চি' },
                      { size: 'XXL', chest: '৪৬ ইঞ্চি', length: '৩১ ইঞ্চি', shoulder: '২১ ইঞ্চি' },
                    ]
                  ).map((row, idx, arr) => (
                    <div
                      key={`${row.size}-${idx}`}
                      className="grid grid-cols-9 gap-2 items-center bg-canvas-50 p-2 rounded-xl border border-canvas-200"
                    >
                      <input
                        value={row.size}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            sizeChart: arr.map((r, i) =>
                              i === idx ? { ...r, size: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Size"
                        className="col-span-2 h-8 px-2 rounded-lg border border-canvas-300 text-xs font-bold text-crimson-600 bg-white"
                      />
                      <input
                        value={row.chest}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            sizeChart: arr.map((r, i) =>
                              i === idx ? { ...r, chest: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Chest"
                        className="col-span-2 h-8 px-2 rounded-lg border border-canvas-300 text-xs bg-white"
                      />
                      <input
                        value={row.length}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            sizeChart: arr.map((r, i) =>
                              i === idx ? { ...r, length: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Length"
                        className="col-span-2 h-8 px-2 rounded-lg border border-canvas-300 text-xs bg-white"
                      />
                      <input
                        value={row.shoulder}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            sizeChart: arr.map((r, i) =>
                              i === idx ? { ...r, shoulder: e.target.value } : r
                            ),
                          })
                        }
                        placeholder="Shoulder"
                        className="col-span-2 h-8 px-2 rounded-lg border border-canvas-300 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete(`Size "${row.size}"`, () =>
                            setSettingsDraft({
                              ...settingsDraft,
                              sizeChart: arr.filter((_, i) => i !== idx),
                            })
                          )
                        }
                        className="col-span-1 h-8 rounded-lg hover:bg-crimson-500/10 text-crimson-600 flex items-center justify-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Footer Social Media Manager */}
              <div className="pt-4 border-t border-canvas-200 space-y-3">
                <h3 className="font-display font-bold text-base text-forest-900">
                  {isEn ? 'Footer Social Media Links Manager' : 'ফুটার সোশ্যাল মিডিয়া লিংক ম্যানেজমেন্ট'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <select
                    value={newSocialPlatform}
                    onChange={(e) => setNewSocialPlatform(e.target.value as SocialPlatform)}
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-xs font-bold bg-white"
                  >
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="tiktok">TikTok</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="twitter">X / Twitter</option>
                    <option value="website">Website</option>
                  </select>
                  <input
                    value={newSocialLabel}
                    onChange={(e) => setNewSocialLabel(e.target.value)}
                    placeholder={isEn ? 'Label (e.g. TikTok)' : 'নাম (যেমন: TikTok)'}
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-xs"
                  />
                  <input
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 px-3 rounded-xl border border-canvas-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSocialUrl.trim()) return;
                      const current: SocialLink[] = settingsDraft.socialLinks || [];
                      const item: SocialLink = {
                        id: `soc-${Date.now().toString().slice(-4)}`,
                        platform: newSocialPlatform,
                        label: newSocialLabel.trim() || newSocialPlatform.toUpperCase(),
                        url: newSocialUrl.trim(),
                        active: true,
                      };
                      const next = [...current, item];
                      setSettingsDraft({ ...settingsDraft, socialLinks: next });
                      onUpdateSettings({ ...settingsDraft, socialLinks: next, coupons: settings.coupons });
                      setNewSocialLabel('');
                      setNewSocialUrl('');
                    }}
                    className="h-10 rounded-xl bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-xs transition-colors"
                  >
                    + {isEn ? 'Add Link' : 'লিংক যোগ করুন'}
                  </button>
                </div>

                <div className="space-y-2">
                  {(settingsDraft.socialLinks || []).map((soc) => (
                    <div
                      key={soc.id}
                      className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-canvas-50 border border-canvas-200"
                    >
                      <span className="px-2.5 py-0.5 rounded-full bg-forest-900 text-gold-300 text-[10px] font-bold uppercase">
                        {soc.platform}
                      </span>
                      <input
                        value={soc.label}
                        onChange={(e) => {
                          const next = (settingsDraft.socialLinks || []).map((x) =>
                            x.id === soc.id ? { ...x, label: e.target.value } : x
                          );
                          setSettingsDraft({ ...settingsDraft, socialLinks: next });
                        }}
                        className="w-28 h-8 px-2 rounded-lg border border-canvas-300 text-xs font-bold bg-white"
                      />
                      <input
                        value={soc.url}
                        onChange={(e) => {
                          const next = (settingsDraft.socialLinks || []).map((x) =>
                            x.id === soc.id ? { ...x, url: e.target.value } : x
                          );
                          setSettingsDraft({ ...settingsDraft, socialLinks: next });
                        }}
                        className="flex-1 min-w-[160px] h-8 px-2 rounded-lg border border-canvas-300 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (settingsDraft.socialLinks || []).map((x) =>
                            x.id === soc.id ? { ...x, active: !x.active } : x
                          );
                          setSettingsDraft({ ...settingsDraft, socialLinks: next });
                          onUpdateSettings({ ...settingsDraft, socialLinks: next, coupons: settings.coupons });
                        }}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                          soc.active
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-canvas-200 text-forest-600'
                        }`}
                      >
                        {soc.active ? (isEn ? 'Shown' : 'চালু') : isEn ? 'Hidden' : 'বন্ধ'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          requestDelete(soc.label, () => {
                            const next = (settingsDraft.socialLinks || []).filter((x) => x.id !== soc.id);
                            setSettingsDraft({ ...settingsDraft, socialLinks: next });
                            onUpdateSettings({ ...settingsDraft, socialLinks: next, coupons: settings.coupons });
                          })
                        }
                        className="h-8 w-8 rounded-lg hover:bg-crimson-500/10 text-crimson-600 flex items-center justify-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Brand Logos & Favicon Control (Auto WebP Upload!) */}
              <div className="pt-4 border-t border-canvas-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base text-forest-900">
                    {isEn ? 'Logo & Favicon Control (Auto WebP)' : 'লোগো ও ফ্যাভিকন কন্ট্রোল (অটো WebP)'}
                  </h3>
                  {webpStatus && (
                    <span className="text-xs font-bold text-emerald-700">{webpStatus}</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Light Navbar Logo */}
                  <div className="p-3 rounded-xl border border-canvas-200 bg-canvas-50 space-y-2">
                    <p className="text-[11px] font-bold text-forest-800">
                      {isEn ? 'Main Logo (Light BG)' : 'মেইন লোগো (সাদা ব্যাকগ্রাউন্ড)'}
                    </p>
                    <div className="h-12 bg-white rounded-lg border border-canvas-200 flex items-center justify-center p-1.5">
                      <img
                        src={settingsDraft.logoUrl || '/images/metrix-logo.png'}
                        alt="Main Logo"
                        className="h-full w-auto object-contain"
                      />
                    </div>
                    <label className="w-full py-1.5 rounded-lg bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors">
                      <Upload className="h-3 w-3" /> {isEn ? 'Upload (WebP)' : 'আপলোড (WebP)'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleWebPUpload(
                            e.target.files?.[0],
                            (url) => setSettingsDraft({ ...settingsDraft, logoUrl: url }),
                            500
                          )
                        }
                      />
                    </label>
                  </div>

                  {/* Dark Footer White Logo */}
                  <div className="p-3 rounded-xl border border-canvas-200 bg-canvas-50 space-y-2">
                    <p className="text-[11px] font-bold text-forest-800">
                      {isEn ? 'White Logo (Dark BG)' : 'সাদা লোগো (ডার্ক ব্যাকগ্রাউন্ড)'}
                    </p>
                    <div className="h-12 bg-forest-900 rounded-lg flex items-center justify-center p-1.5">
                      <img
                        src={settingsDraft.logoWhiteUrl || '/images/metrix-logo-white.png'}
                        alt="White Logo"
                        className="h-full w-auto object-contain"
                      />
                    </div>
                    <label className="w-full py-1.5 rounded-lg bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors">
                      <Upload className="h-3 w-3" /> {isEn ? 'Upload (WebP)' : 'আপলোড (WebP)'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleWebPUpload(
                            e.target.files?.[0],
                            (url) => setSettingsDraft({ ...settingsDraft, logoWhiteUrl: url }),
                            500
                          )
                        }
                      />
                    </label>
                  </div>

                  {/* Favicon */}
                  <div className="p-3 rounded-xl border border-canvas-200 bg-canvas-50 space-y-2">
                    <p className="text-[11px] font-bold text-forest-800">
                      {isEn ? 'Favicon (Browser Tab)' : 'ফ্যাভিকন (ব্রাউজার ট্যাব)'}
                    </p>
                    <div className="h-12 bg-white rounded-lg border border-canvas-200 flex items-center justify-center p-2">
                      <img
                        src={settingsDraft.faviconUrl || '/images/favicon.png'}
                        alt="Favicon"
                        className="h-8 w-8 object-contain"
                      />
                    </div>
                    <label className="w-full py-1.5 rounded-lg bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors">
                      <Upload className="h-3 w-3" /> {isEn ? 'Upload (WebP)' : 'আপলোড (WebP)'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleWebPUpload(
                            e.target.files?.[0],
                            (url) => setSettingsDraft({ ...settingsDraft, faviconUrl: url }),
                            128
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
                  >
                    {isEn ? 'Save Settings' : 'সেটিংস সংরক্ষণ করুন'}
                  </button>
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      {isEn ? 'Saved!' : 'সংরক্ষিত হয়েছে!'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    requestDelete(
                      isEn ? 'ALL Demo Data (Reset Store)' : 'সব ডেমো ডেটা (স্টোর রিসেট)',
                      onResetAllData
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-crimson-500/30 text-crimson-600 hover:bg-crimson-500/10 text-xs font-bold transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isEn ? 'Reset Demo Data' : 'ডেমো ডেটা রিসেট'}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* ===================== PRODUCT MODAL ===================== */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {editingProduct
                  ? isEn
                    ? 'Edit Product'
                    : 'পণ্য আপডেট করুন'
                  : isEn
                  ? 'Add New Product'
                  : 'নতুন পণ্য যোগ করুন'}
              </h3>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Product Name *' : 'পণ্যের নাম *'}
                  </label>
                  <input
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Subtitle' : 'সাবটাইটেল'}
                  </label>
                  <input
                    value={formState.subtitle}
                    onChange={(e) => setFormState({ ...formState, subtitle: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Category' : 'ক্যাটাগরি'}
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value as CategorySlug })
                    }
                    className="w-full h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                  >
                    {(['polo', 'tshirt', 'panjabi', 'shirt', 'hoodie', 'denim', 'women', 'accessories'] as CategorySlug[]).map((k) => (
                      <option key={k} value={k}>
                        {getCategoryLabel(k, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Price (৳)' : 'মূল্য (৳)'}
                  </label>
                  <input
                    type="number"
                    required
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">
                    {isEn ? 'Stock' : 'স্টক'}
                  </label>
                  <input
                    type="number"
                    required
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Preset Image' : 'ছবি নির্বাচন'}
                    </label>
                    <select
                      value={formState.image}
                      onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                      className="w-full h-10 px-2 rounded-xl border border-canvas-300 text-sm"
                    >
                      {IMAGE_PRESETS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      {isEn ? 'Or Custom Image URL' : 'অথবা কাস্টম ছবির URL'}
                    </label>
                    <input
                      value={formState.customImageUrl}
                      onChange={(e) => setFormState({ ...formState, customImageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="px-4 py-2 rounded-xl border border-dashed border-forest-900/40 bg-canvas-50 hover:bg-canvas-100 text-forest-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-crimson-500" />
                    {isEn ? 'Upload Image (Auto WebP)' : 'ছবি আপলোড (অটো WebP)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleWebPUpload(
                          e.target.files?.[0],
                          (url) => setFormState((prev) => ({ ...prev, customImageUrl: url })),
                          1000
                        )
                      }
                    />
                  </label>
                  {webpStatus && (
                    <span className="text-xs font-bold text-emerald-700">{webpStatus}</span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1.5">
                  {isEn ? 'Sizes' : 'সাইজসমূহ'}
                </label>
                <div className="flex gap-2">
                  {ALL_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`h-9 w-11 rounded-lg text-xs font-bold border ${
                        formState.sizes.includes(sz)
                          ? 'bg-forest-900 border-forest-900 text-gold-300'
                          : 'border-canvas-300 text-forest-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
              {/* Per-Color Variants & Separate Images Manager */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-canvas-50 border border-canvas-200">
                <p className="text-xs font-bold text-forest-900">
                  {isEn ? 'Colors & Per-Color Images' : 'রঙ ও প্রতিটি রঙের আলাদা ছবি'}
                </p>

                <div className="space-y-2">
                  {formState.colors.map((c, idx) => (
                    <div
                      key={`${c.name}-${idx}`}
                      className="flex items-center gap-2 bg-white p-2 rounded-xl border border-canvas-200"
                    >
                      <input
                        type="color"
                        value={c.hex}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            colors: prev.colors.map((col, i) =>
                              i === idx ? { ...col, hex: e.target.value } : col
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded cursor-pointer border-0 bg-transparent shrink-0"
                      />
                      <input
                        value={c.name}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            colors: prev.colors.map((col, i) =>
                              i === idx ? { ...col, name: e.target.value } : col
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Color name' : 'রঙের নাম'}
                        className="w-24 h-8 px-2 rounded-lg border border-canvas-300 text-xs shrink-0"
                      />
                      <input
                        value={c.image || ''}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            colors: prev.colors.map((col, i) =>
                              i === idx ? { ...col, image: e.target.value } : col
                            ),
                          }))
                        }
                        placeholder={isEn ? 'Image URL for this color' : 'এই রঙের ছবির URL'}
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg border border-canvas-300 text-xs"
                      />
                      {c.image && (
                        <img
                          src={c.image}
                          alt={c.name}
                          className="h-8 w-8 rounded-lg object-cover border border-canvas-200 shrink-0"
                        />
                      )}
                      <label
                        title={isEn ? 'Upload WebP for this color' : 'এই রঙের ছবি আপলোড (WebP)'}
                        className="h-8 w-8 rounded-lg bg-canvas-100 hover:bg-forest-900 hover:text-gold-300 flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleWebPUpload(
                              e.target.files?.[0],
                              (url) =>
                                setFormState((prev) => ({
                                  ...prev,
                                  colors: prev.colors.map((col, i) =>
                                    i === idx ? { ...col, image: url } : col
                                  ),
                                })),
                              900
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((_, i) => i !== idx),
                          }))
                        }
                        className="h-8 w-8 rounded-lg hover:bg-crimson-500/10 text-crimson-600 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Color Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="h-8 w-8 rounded cursor-pointer border border-canvas-300"
                  />
                  <input
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder={isEn ? 'New color name' : 'নতুন রঙের নাম'}
                    className="w-28 h-8 px-2.5 rounded-lg border border-canvas-300 text-xs bg-white"
                  />
                  <input
                    value={newColorImage}
                    onChange={(e) => setNewColorImage(e.target.value)}
                    placeholder={isEn ? 'Color image URL (optional)' : 'ছবির URL (ঐচ্ছিক)'}
                    className="flex-1 min-w-[120px] h-8 px-2.5 rounded-lg border border-canvas-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddColorVariant}
                    className="h-8 px-3 rounded-lg bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white text-xs font-bold transition-colors"
                  >
                    + {isEn ? 'Add Color' : 'রঙ যোগ'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  {isEn ? 'Description' : 'বিবরণ'}
                </label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-canvas-300 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-forest-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.hangingRack}
                  onChange={(e) => setFormState({ ...formState, hangingRack: e.target.checked })}
                  className="rounded accent-forest-900"
                />
                {isEn ? 'Show on homepage hanger rack' : 'হোমপেজের হ্যাংগার র‍্যাকে দেখান'}
              </label>
            </div>
            <div className="px-6 py-4 bg-canvas-50 border-t border-canvas-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-5 py-2 rounded-full border border-canvas-300 text-sm font-bold text-forest-800"
              >
                {isEn ? 'Cancel' : 'বাতিল'}
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm"
              >
                {isEn ? 'Save Product' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================== ORDER INVOICE MODAL ===================== */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[24px] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {isEn ? `Invoice: ${selectedOrder.id}` : `অর্ডার ইনভয়েস: ${selectedOrder.id}`}
              </h3>
              <button onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="bg-canvas-100 rounded-xl p-4 space-y-1">
                <p className="font-bold text-forest-900">{selectedOrder.customerName}</p>
                <p className="text-forest-700">{selectedOrder.phone}</p>
                <p className="text-forest-600 text-xs">
                  {selectedOrder.address}, {selectedOrder.city}
                </p>
              </div>
              <div className="divide-y divide-canvas-200">
                {selectedOrder.items.map((it, i) => (
                  <div key={i} className="py-2.5 flex justify-between gap-2">
                    <div>
                      <p className="font-bold text-forest-900">{it.name}</p>
                      <p className="text-xs text-forest-600">
                        {it.size} · {it.color} × {isEn ? it.qty : toBnNumber(it.qty)}
                      </p>
                    </div>
                    <span className="font-display font-bold text-crimson-600">
                      {formatTaka(it.price * it.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-canvas-200 pt-3 space-y-1">
                <div className="flex justify-between text-forest-700">
                  <span>{isEn ? 'Subtotal' : 'সাবটোটাল'}</span>
                  <span>{formatTaka(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-forest-700">
                  <span>{isEn ? 'Delivery' : 'ডেলিভারি'}</span>
                  <span>{formatTaka(selectedOrder.deliveryCharge)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>{isEn ? 'Discount' : 'ডিসকাউন্ট'}</span>
                    <span>-{formatTaka(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-display font-bold text-lg text-forest-950 pt-1">
                  <span>{isEn ? 'Total' : 'সর্বমোট'}</span>
                  <span className="text-crimson-600">{formatTaka(selectedOrder.total)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    setEmailModalOrder(selectedOrder);
                  }}
                  className="py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  {isEn ? 'Send Email' : 'ইমেইল পাঠান'}
                </button>
                <button
                  onClick={() => window.print()}
                  className="py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Printer className="h-4 w-4" />
                  {isEn ? 'Print' : 'প্রিন্ট'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 1-CLICK ORDER CONFIRMATION EMAIL MODAL ===================== */}
      {emailModalOrder && (() => {
        const draft = buildOrderEmail(emailModalOrder);
        const mailtoUrl = `mailto:${encodeURIComponent(draft.to)}?subject=${encodeURIComponent(
          draft.subject
        )}&body=${encodeURIComponent(draft.body)}`;
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm"
            onClick={() => setEmailModalOrder(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-[26px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-5 w-5 text-gold-400" />
                  <h3 className="font-display text-lg font-bold">
                    {isEn
                      ? `Confirmation Email — #${emailModalOrder.id}`
                      : `অর্ডার কনফার্মেশন ইমেইল — #${emailModalOrder.id}`}
                  </h3>
                </div>
                <button onClick={() => setEmailModalOrder(null)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-3 text-sm">
                <div className="bg-canvas-100 rounded-xl p-3 text-xs space-y-1">
                  <p>
                    <strong>{isEn ? 'From:' : 'প্রেরক:'}</strong>{' '}
                    {draft.fromName} &lt;{draft.fromEmail}&gt;
                  </p>
                  <p>
                    <strong>{isEn ? 'To:' : 'প্রাপক:'}</strong>{' '}
                    {draft.to || (isEn ? '(No email saved — enter manually in mail app)' : '(ইমেইল নেই — মেইল অ্যাপে লিখুন)')}
                  </p>
                  <p>
                    <strong>{isEn ? 'Subject:' : 'বিষয়:'}</strong> {draft.subject}
                  </p>
                </div>

                <textarea
                  readOnly
                  rows={11}
                  value={draft.body}
                  className="w-full p-3.5 rounded-xl border border-canvas-300 bg-canvas-50 text-xs leading-relaxed text-forest-900 focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 2000);
                    }}
                    className="py-2.5 px-4 rounded-full border border-canvas-300 hover:border-forest-900 text-forest-900 font-display font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedEmail
                      ? isEn
                        ? 'Copied!'
                        : 'কপি হয়েছে!'
                      : isEn
                      ? 'Copy Email Text'
                      : 'ইমেইল কপি করুন'}
                  </button>

                  <a
                    href={mailtoUrl}
                    onClick={() => {
                      onMarkEmailSent(emailModalOrder.id);
                    }}
                    className="py-2.5 px-4 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isEn ? 'Send in 1 Click' : '১-ক্লিকে ইমেইল পাঠান'}
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onMarkEmailSent(emailModalOrder.id);
                    setEmailModalOrder(null);
                  }}
                  className="w-full py-2 text-xs font-bold text-emerald-700 hover:underline"
                >
                  ✓ {isEn ? 'Mark as Confirmation Sent' : 'ইমেইল পাঠানো হয়েছে হিসেবে চিহ্নিত করুন'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================== 1-CLICK BULK STAGE EMAIL MODAL ===================== */}
      {bulkEmailStage && (() => {
        const targetOrders = orders.filter((o) => o.status === bulkEmailStage);
        const recipients = Array.from(
          new Set(targetOrders.map((o) => getOrderRecipientEmail(o)).filter(Boolean))
        );
        const tpl = getStageTemplate(bulkEmailStage);
        const senderName = settings.emailSenderName || 'Metrix Lifestyle';
        const senderEmail = settings.emailSenderAddress || settings.email || 'metrixjerseys@gmail.com';
        const previewSubject = renderTemplate(tpl.subject, targetOrders[0]);
        const previewBody = renderTemplate(tpl.body, targetOrders[0]);
        const bccMailto = `mailto:${encodeURIComponent(senderEmail)}?bcc=${encodeURIComponent(
          recipients.join(',')
        )}&subject=${encodeURIComponent(previewSubject)}&body=${encodeURIComponent(previewBody)}`;

        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
            onClick={() => setBulkEmailStage(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-white rounded-[26px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-5 w-5 text-gold-400" />
                  <h3 className="font-display text-lg font-bold">
                    {isEn
                      ? `Bulk Email: ${getOrderStatusLabel(bulkEmailStage, 'en')} (${targetOrders.length})`
                      : `বাল্ক ইমেইল: ${getOrderStatusLabel(bulkEmailStage, 'bn')} (${toBnNumber(
                          targetOrders.length
                        )}টি অর্ডার)`}
                  </h3>
                </div>
                <button onClick={() => setBulkEmailStage(null)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 text-sm">
                <div className="bg-canvas-100 rounded-xl p-3.5 text-xs space-y-1.5">
                  <p>
                    <strong>{isEn ? 'From:' : 'প্রেরক:'}</strong> {senderName} &lt;{senderEmail}&gt;
                  </p>
                  <p>
                    <strong>{isEn ? 'Recipients (BCC):' : 'প্রাপক তালিকা (BCC):'}</strong>{' '}
                    {recipients.length > 0
                      ? recipients.join(', ')
                      : isEn
                      ? 'No emails saved in this stage yet'
                      : 'এই স্ট্যাটাসের অর্ডারে কোনো ইমেইল পাওয়া যায়নি'}
                  </p>
                  <p>
                    <strong>{isEn ? 'Subject:' : 'বিষয়:'}</strong> {previewSubject}
                  </p>
                </div>

                <textarea
                  readOnly
                  rows={8}
                  value={previewBody}
                  className="w-full p-3.5 rounded-xl border border-canvas-300 bg-canvas-50 text-xs leading-relaxed text-forest-900"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(recipients.join(', '));
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 2000);
                    }}
                    className="py-2.5 px-4 rounded-full border border-canvas-300 hover:border-forest-900 text-forest-900 font-display font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedEmail
                      ? isEn
                        ? 'Emails Copied!'
                        : 'ইমেইল কপি হয়েছে!'
                      : isEn
                      ? 'Copy All Emails'
                      : 'সব ইমেইল কপি করুন'}
                  </button>

                  <a
                    href={bccMailto}
                    onClick={() => {
                      onBulkMarkEmailsSent(targetOrders.map((o) => o.id));
                      setBulkEmailStage(null);
                    }}
                    className="py-2.5 px-4 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isEn ? 'Send All in 1 Click (BCC)' : '১-ক্লিকে সবাইকে পাঠান (BCC)'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================== LEAD FULL PROFILE MODAL ===================== */}
      {selectedLead && (() => {
        const leadOrders = orders.filter(
          (o) =>
            o.userId === selectedLead.id ||
            o.phone.replace(/\D/g, '') === selectedLead.phone.replace(/\D/g, '')
        );
        const totalSpent = leadOrders
          .filter((o) => o.status !== 'cancelled')
          .reduce((s, o) => s + o.total, 0);
        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
            onClick={() => setSelectedLead(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gold-400 text-forest-950 font-display font-bold text-lg flex items-center justify-center">
                    {selectedLead.name.slice(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">{selectedLead.name}</h3>
                    <p className="text-[11px] text-gold-300">
                      {isEn ? 'Lead Profile · Joined' : 'লিড প্রোফাইল · যোগ দিয়েছেন'} {selectedLead.createdAt}
                    </p>
                  </div>
                </div>
                <button onClick={() => setSelectedLead(null)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-canvas-100 rounded-xl p-3.5 space-y-1">
                    <p className="text-[11px] font-bold text-forest-600">
                      {isEn ? 'Contact Info' : 'যোগাযোগের তথ্য'}
                    </p>
                    <p className="font-medium text-forest-900">{selectedLead.email}</p>
                    <p className="text-forest-800">{selectedLead.phone}</p>
                  </div>
                  <div className="bg-canvas-100 rounded-xl p-3.5 space-y-1">
                    <p className="text-[11px] font-bold text-forest-600">
                      {isEn ? 'Delivery Address' : 'ডেলিভারি ঠিকানা'}
                    </p>
                    <p className="text-forest-900">
                      {selectedLead.address || (isEn ? 'Not provided' : 'দেওয়া হয়নি')}
                    </p>
                    <p className="text-xs text-forest-600">{selectedLead.city}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-canvas-200 p-3.5 text-center">
                    <p className="text-[11px] text-forest-600">{isEn ? 'Total Orders' : 'মোট অর্ডার'}</p>
                    <p className="font-display text-2xl font-bold text-forest-900">
                      {isEn ? leadOrders.length : toBnNumber(leadOrders.length)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-canvas-200 p-3.5 text-center">
                    <p className="text-[11px] text-forest-600">{isEn ? 'Lifetime Spend' : 'মোট খরচ'}</p>
                    <p className="font-display text-2xl font-bold text-crimson-600">
                      {formatTaka(totalSpent, lang)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-display font-bold text-base text-forest-900">
                    {isEn ? 'Order History' : 'অর্ডারের ইতিহাস'}
                  </h4>
                  {leadOrders.length === 0 ? (
                    <p className="text-xs text-forest-600 bg-canvas-50 rounded-xl p-4">
                      {isEn ? 'No orders placed yet.' : 'এখনও কোনো অর্ডার করেননি।'}
                    </p>
                  ) : (
                    leadOrders.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-xl border border-canvas-200 p-3.5 space-y-2 bg-canvas-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-forest-900">#{o.id}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${ORDER_STATUS_META[o.status].badgeClass}`}
                          >
                            {getOrderStatusLabel(o.status, lang)}
                          </span>
                          <span className="font-display font-bold text-crimson-600">
                            {formatTaka(o.total, lang)}
                          </span>
                        </div>
                        <div className="text-xs text-forest-700 space-y-0.5">
                          {o.items.map((it, idx) => (
                            <p key={idx}>
                              • {it.name} ({it.size}, {it.color}) × {it.qty}
                            </p>
                          ))}
                        </div>
                        <p className="text-[10px] text-forest-600">
                          {o.createdAt?.slice(0, 10)} · {o.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {selectedLead.devices && selectedLead.devices.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-base text-forest-900">
                      {isEn ? 'Login Devices' : 'লগইন ডিভাইসসমূহ'}
                    </h4>
                    {selectedLead.devices.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between text-xs bg-canvas-100 rounded-xl px-3.5 py-2.5"
                      >
                        <span className="font-medium text-forest-900">{d.device}</span>
                        <span className="text-forest-600">
                          {d.location} · {d.lastActive}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================== ADMIN/STAFF PASSWORD RESET MODAL ===================== */}
      {adminResetTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setAdminResetTarget(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (adminResetPass.length < 6) return;
              onUpdateUser({ ...adminResetTarget, password: adminResetPass });
              setAdminResetTarget(null);
              setAdminResetPass('');
              setAdminTeamMsg(
                isEn ? '✓ Password updated!' : '✓ পাসওয়ার্ড আপডেট হয়েছে!'
              );
              setTimeout(() => setAdminTeamMsg(null), 2500);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[24px] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-forest-900 text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {isEn ? 'Reset Password' : 'পাসওয়ার্ড পরিবর্তন'}
              </h3>
              <button type="button" onClick={() => setAdminResetTarget(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-forest-700">
                <strong>{adminResetTarget.name}</strong> ({adminResetTarget.email})
              </p>
              <input
                type="password"
                required
                minLength={6}
                value={adminResetPass}
                onChange={(e) => setAdminResetPass(e.target.value)}
                placeholder={isEn ? 'New password (min 6 chars)' : 'নতুন পাসওয়ার্ড (৬+ অক্ষর)'}
                className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdminResetTarget(null)}
                  className="px-4 py-2 rounded-full border border-canvas-300 text-xs font-bold"
                >
                  {isEn ? 'Cancel' : 'বাতিল'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white text-xs font-bold"
                >
                  {isEn ? 'Update Password' : 'আপডেট করুন'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ===================== 2-STEP DELETE CONFIRMATION MODAL ===================== */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setPendingDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[26px] shadow-2xl overflow-hidden"
          >
            <div
              className={`px-6 py-4 text-white flex items-center justify-between ${
                pendingDelete.step === 2 ? 'bg-crimson-600' : 'bg-forest-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-gold-300" />
                <h3 className="font-display text-lg font-bold">
                  {pendingDelete.step === 1
                    ? isEn
                      ? 'Confirm Delete (Step 1 of 2)'
                      : 'মুছে ফেলার নিশ্চিতকরণ (ধাপ ১/২)'
                    : isEn
                    ? 'Final Warning (Step 2 of 2)'
                    : 'চূড়ান্ত সতর্কতা (ধাপ ২/২)'}
                </h3>
              </div>
              <button onClick={() => setPendingDelete(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {pendingDelete.step === 1 ? (
                <p className="text-sm text-forest-800 leading-relaxed">
                  {isEn ? (
                    <>
                      Are you sure you want to delete{' '}
                      <strong className="text-crimson-600">"{pendingDelete.label}"</strong>? You will
                      be asked to confirm one more time.
                    </>
                  ) : (
                    <>
                      আপনি কি নিশ্চিত যে{' '}
                      <strong className="text-crimson-600">"{pendingDelete.label}"</strong> মুছে
                      ফেলতে চান? চূড়ান্ত করার আগে আরও একবার নিশ্চিত করতে হবে।
                    </>
                  )}
                </p>
              ) : (
                <div className="p-4 rounded-2xl bg-crimson-500/10 border border-crimson-500/30 text-sm text-crimson-700 leading-relaxed">
                  {isEn ? (
                    <>
                      <strong>Final Confirmation:</strong> Deleting{' '}
                      <strong>"{pendingDelete.label}"</strong> is permanent and cannot be undone.
                    </>
                  ) : (
                    <>
                      <strong>চূড়ান্ত নিশ্চিতকরণ:</strong>{' '}
                      <strong>"{pendingDelete.label}"</strong> স্থায়ীভাবে মুছে যাবে এবং এটি আর ফেরত
                      আনা যাবে না।
                    </>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="px-5 py-2.5 rounded-full border border-canvas-300 text-forest-800 font-display font-bold text-xs hover:bg-canvas-100"
                >
                  {isEn ? 'Cancel' : 'বাতিল'}
                </button>
                {pendingDelete.step === 1 ? (
                  <button
                    type="button"
                    onClick={() => setPendingDelete({ ...pendingDelete, step: 2 })}
                    className="px-5 py-2.5 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-xs"
                  >
                    {isEn ? 'Yes, Continue (1/2)' : 'হ্যাঁ, পরবর্তী ধাপে যান (১/২)'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      pendingDelete.action();
                      setPendingDelete(null);
                    }}
                    className="px-5 py-2.5 rounded-full bg-crimson-600 hover:bg-crimson-700 text-white font-display font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isEn ? 'Delete Permanently (2/2)' : 'চূড়ান্তভাবে মুছে ফেলুন (২/২)'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

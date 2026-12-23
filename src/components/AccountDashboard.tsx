import React, { useState } from 'react';
import {
  ArrowLeft,
  Package,
  User as UserIcon,
  LogOut,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Smartphone,
  Lock,
  Trash2,
  Eye,
  EyeOff,
  Ruler,
  ShoppingBag,
  Camera,
} from 'lucide-react';
import { Order, ProductSize, User } from '../types';
import { formatTaka, ORDER_STATUS_META, toBnNumber } from '../utils/format';
import { getPasswordStrength } from '../utils/security';
import { convertImageFileToWebP } from '../utils/webp';

interface AccountDashboardProps {
  user: User;
  orders: Order[];
  onBackHome: () => void;
  onUpdateProfile: (updated: User) => void;
  onLogout: () => void;
  onOpenShop: () => void;
}

const SIZE_OPTIONS: ProductSize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const AccountDashboard: React.FC<AccountDashboardProps> = ({
  user,
  orders,
  onBackHome,
  onUpdateProfile,
  onLogout,
  onOpenShop,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'security'>('orders');

  // Editable Profile fields
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [altPhone, setAltPhone] = useState(user.altPhone || '');
  const [city, setCity] = useState(user.city);
  const [address, setAddress] = useState(user.address);
  const [gender, setGender] = useState(user.gender || '');
  const [dob, setDob] = useState(user.dob || '');
  const [preferredSize, setPreferredSize] = useState<ProductSize | undefined>(user.preferredSize);
  const [saved, setSaved] = useState(false);

  // Password Change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Device / Item Delete Confirmation
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const myOrders = orders.filter(
    (o) =>
      o.userId === user.id ||
      (user.phone && o.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
  );
  const totalSpent = myOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = myOrders.filter(
    (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'shipped'
  ).length;
  const deliveredCount = myOrders.filter((o) => o.status === 'delivered').length;

  const strength = getPasswordStrength(newPassword);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      altPhone: altPhone.trim() || undefined,
      city: city.trim() || user.city,
      address: address.trim(),
      gender: gender || undefined,
      dob: dob || undefined,
      preferredSize,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2600);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPassword.length < 6) {
      setPassMsg({ type: 'err', text: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'err', text: 'পাসওয়ার্ড দুটি মিলছে না।' });
      return;
    }
    onUpdateProfile({ ...user, password: newPassword });
    setNewPassword('');
    setConfirmPassword('');
    setPassMsg({ type: 'ok', text: '✓ পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!' });
    setTimeout(() => setPassMsg(null), 3000);
  };

  const handleRemoveDevice = (devId: string) => {
    const nextDevices = (user.devices || []).filter((d) => d.id !== devId);
    onUpdateProfile({ ...user, devices: nextDevices });
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { dataUrl } = await convertImageFileToWebP(file, 320, 0.84);
      onUpdateProfile({ ...user, avatarUrl: dataUrl });
    } catch {
      // ignore invalid file
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 min-h-[70vh] animate-hero-up">
      <button
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-crimson-600 mb-5"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> হোমে ফিরে যান
      </button>

      {/* Rich Profile Hero Card */}
      <div className="bg-gradient-to-br from-forest-900 via-forest-850 to-forest-950 rounded-[26px] p-6 sm:p-8 text-white shadow-xl mb-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-gold-400/20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-16 w-16 rounded-2xl object-cover border-2 border-gold-400 shadow-md"
                />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-gold-400 text-forest-950 font-display font-bold text-3xl flex items-center justify-center shadow-md">
                  {user.name.slice(0, 1)}
                </div>
              )}
              <label
                title="প্রোফাইল ছবি আপলোড করুন (WebP)"
                className="absolute -bottom-1.5 -right-1.5 h-7 w-7 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white border-2 border-forest-900 flex items-center justify-center cursor-pointer shadow transition-colors"
              >
                <Camera className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                />
              </label>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-bold">{user.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                  ভেরিফায়েড মেম্বার
                </span>
              </div>
              <p className="text-xs text-canvas-200/80 mt-1">
                {user.email} · যোগ দিয়েছেন: {user.createdAt}
              </p>
              {user.preferredSize && (
                <p className="text-[11px] text-gold-300 mt-1 inline-flex items-center gap-1">
                  <Ruler className="h-3 w-3" /> পছন্দের সাইজ: <strong>{user.preferredSize}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={onOpenShop}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 text-xs font-display font-bold transition-colors"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> শপিং করুন
            </button>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-crimson-500 text-xs font-display font-bold transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" /> লগআউট
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] text-canvas-300/75">মোট অর্ডার</p>
            <p className="font-display text-2xl font-bold text-white mt-0.5">
              {toBnNumber(myOrders.length)}
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] text-canvas-300/75">চলমান অর্ডার</p>
            <p className="font-display text-2xl font-bold text-gold-300 mt-0.5">
              {toBnNumber(activeOrdersCount)}
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] text-canvas-300/75">ডেলিভারড</p>
            <p className="font-display text-2xl font-bold text-emerald-300 mt-0.5">
              {toBnNumber(deliveredCount)}
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] text-canvas-300/75">মোট খরচ</p>
            <p className="font-display text-2xl font-bold text-gold-300 mt-0.5">
              {formatTaka(totalSpent)}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-6">
        <button
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
            activeTab === 'orders'
              ? 'bg-forest-900 text-gold-300 shadow-sm'
              : 'bg-white border border-canvas-200 text-forest-800 hover:bg-canvas-200/70'
          }`}
        >
          <Package className="h-4 w-4" /> আমার অর্ডারসমূহ ({toBnNumber(myOrders.length)})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
            activeTab === 'profile'
              ? 'bg-forest-900 text-gold-300 shadow-sm'
              : 'bg-white border border-canvas-200 text-forest-800 hover:bg-canvas-200/70'
          }`}
        >
          <UserIcon className="h-4 w-4" /> প্রোফাইল ও ঠিকানা
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-display font-bold whitespace-nowrap transition-colors ${
            activeTab === 'security'
              ? 'bg-forest-900 text-gold-300 shadow-sm'
              : 'bg-white border border-canvas-200 text-forest-800 hover:bg-canvas-200/70'
          }`}
        >
          <ShieldCheck className="h-4 w-4" /> নিরাপত্তা ও ডিভাইস
        </button>
      </div>

      {/* =================== TAB 1: ORDERS =================== */}
      {activeTab === 'orders' &&
        (myOrders.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-canvas-200 py-16 px-4 text-center space-y-3">
            <Package className="h-10 w-10 text-canvas-300 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-forest-900">
              এখনও কোনো অর্ডার নেই
            </h3>
            <p className="text-sm text-forest-600">
              আমাদের নতুন কালেকশন ঘুরে আপনার প্রথম অর্ডারটি করুন।
            </p>
            <button
              onClick={onOpenShop}
              className="mt-2 px-6 py-2.5 rounded-full bg-gold-400 text-forest-950 font-display font-bold text-sm"
            >
              কালেকশন দেখুন
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myOrders.map((order) => {
              const stepOrder = ['pending', 'confirmed', 'shipped', 'delivered'];
              const idx = stepOrder.indexOf(order.status);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-4 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-canvas-100">
                    <div>
                      <p className="font-display text-xl font-bold text-forest-900">
                        অর্ডার #{order.id}
                      </p>
                      <p className="text-xs text-forest-600">
                        {order.address}, {order.city} · {order.paymentMethod.toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full border text-xs font-bold ${
                          ORDER_STATUS_META[order.status].badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[order.status].label}
                      </span>
                      <span className="font-display text-xl font-bold text-crimson-600">
                        {formatTaka(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {order.items.map((it, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 bg-canvas-50 border border-canvas-200 rounded-xl p-2 pr-4"
                      >
                        <img
                          src={it.image}
                          alt={it.name}
                          className="h-12 w-10 rounded-lg object-cover"
                        />
                        <div className="text-xs">
                          <p className="font-display font-bold text-sm text-forest-900">{it.name}</p>
                          <p className="text-forest-600">
                            সাইজ: {it.size} · {it.color} × {toBnNumber(it.qty)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.status !== 'cancelled' && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {[
                        { label: 'পেন্ডিং', icon: Clock },
                        { label: 'কনফার্মড', icon: CheckCircle2 },
                        { label: 'শিপড', icon: Truck },
                        { label: 'ডেলিভারড', icon: CheckCircle2 },
                      ].map((s, sIdx) => {
                        const Icon = s.icon;
                        const active = sIdx <= idx;
                        return (
                          <div key={s.label} className="flex items-center gap-2">
                            <span
                              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-forest-900 text-gold-300'
                                  : 'bg-canvas-100 text-canvas-300'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <span
                              className={`text-xs font-medium hidden sm:inline ${
                                active ? 'text-forest-900' : 'text-forest-600/45'
                              }`}
                            >
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

      {/* =================== TAB 2: RICH PROFILE & ADDRESS =================== */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-bold text-forest-900">
              ব্যক্তিগত তথ্য ও ডেলিভারি প্রোফাইল
            </h3>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> সংরক্ষিত হয়েছে!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">পূর্ণ নাম</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">ইমেইল (ভেরিফায়েড)</label>
              <div className="relative">
                <Mail className="h-3.5 w-3.5 text-forest-600/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  disabled
                  value={user.email}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-canvas-200 bg-canvas-100 text-sm text-forest-600"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">প্রধান মোবাইল নম্বর</label>
              <div className="relative">
                <Phone className="h-3.5 w-3.5 text-forest-600/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">
                বিকল্প মোবাইল নম্বর (ঐচ্ছিক)
              </label>
              <input
                value={altPhone}
                onChange={(e) => setAltPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">শহর / জেলা</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">জেন্ডার (ঐচ্ছিক)</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm bg-white"
              >
                <option value="">নির্বাচন করুন</option>
                <option value="পুরুষ">পুরুষ (Male)</option>
                <option value="নারী">নারী (Female)</option>
                <option value="অন্যান্য">অন্যান্য</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">জন্মতারিখ (ঐচ্ছিক)</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-900 mb-2">
              আপনার পছন্দের পোশাকের সাইজ (অটো-সাজেস্টের জন্য)
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPreferredSize(sz)}
                  className={`h-9 min-w-[44px] px-3 rounded-xl border text-xs font-bold transition-all ${
                    preferredSize === sz
                      ? 'bg-forest-900 border-forest-900 text-gold-300 shadow-sm'
                      : 'bg-canvas-50 border-canvas-300 text-forest-800 hover:border-forest-700'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-900 mb-1">
              ডিফল্ট ডেলিভারি ঠিকানা
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-forest-600/60 absolute left-3 top-3" />
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="বাসা নং, রোড, এলাকা..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-7 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
          >
            প্রোফাইল সংরক্ষণ করুন
          </button>
        </form>
      )}

      {/* =================== TAB 3: SECURITY & LOGIN DEVICES =================== */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-crimson-500" />
              <h3 className="font-display text-xl font-bold text-forest-900">পাসওয়ার্ড পরিবর্তন</h3>
            </div>

            {passMsg && (
              <div
                className={`px-4 py-2.5 rounded-xl text-xs font-bold ${
                  passMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-crimson-500/10 text-crimson-600 border border-crimson-500/30'
                }`}
              >
                {passMsg.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">নতুন পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 pr-10 rounded-xl border border-canvas-300 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-1.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-full ${
                          i <= strength.score ? strength.color : 'bg-canvas-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-forest-700 font-medium">{strength.label}</p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">
                নতুন পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm transition-colors"
            >
              পাসওয়ার্ড আপডেট করুন
            </button>
          </form>

          {/* Active Login Devices */}
          <div className="bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-forest-800" />
              <h3 className="font-display text-xl font-bold text-forest-900">সক্রিয় লগইন ডিভাইস</h3>
            </div>
            <p className="text-xs text-forest-600">
              কোনো অপরিচিত ডিভাইস দেখলে সাথে সাথে রিমুভ করে দিন।
            </p>
            <div className="space-y-2.5">
              {(user.devices || []).length === 0 ? (
                <p className="text-xs text-forest-600 bg-canvas-50 rounded-xl p-4">
                  কোনো অতিরিক্ত ডিভাইস নেই।
                </p>
              ) : (
                (user.devices || []).map((dev) => (
                  <div
                    key={dev.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-canvas-50 border border-canvas-200"
                  >
                    <div>
                      <p className="font-display font-bold text-sm text-forest-900 flex items-center gap-2">
                        {dev.device}
                        {dev.current && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                            এই ডিভাইস
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-forest-600 mt-0.5">
                        {dev.location} · {dev.lastActive}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'ডিভাইস রিমুভ নিশ্চিতকরণ',
                          message: `আপনি কি নিশ্চিত যে "${dev.device}" ডিভাইসটি আপনার অ্যাকাউন্ট থেকে রিমুভ করতে চান?`,
                          onConfirm: () => handleRemoveDevice(dev.id),
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-crimson-500/10 text-crimson-600 transition-colors"
                      title="ডিভাইস সরান"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete / Remove Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[24px] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-crimson-600 text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{confirmDelete.title}</h3>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="text-white/80 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-sm text-forest-800 leading-relaxed">{confirmDelete.message}</p>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 rounded-full border border-canvas-300 text-forest-800 text-xs font-display font-bold hover:bg-canvas-100"
                >
                  না, বাতিল করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmDelete.onConfirm();
                    setConfirmDelete(null);
                  }}
                  className="px-5 py-2 rounded-full bg-crimson-600 hover:bg-crimson-700 text-white text-xs font-display font-bold inline-flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  হ্যাঁ, রিমুভ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

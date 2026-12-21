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
} from 'lucide-react';
import { Order, User } from '../types';
import { formatTaka, ORDER_STATUS_META, toBnNumber } from '../utils/format';

interface AccountDashboardProps {
  user: User;
  orders: Order[];
  onBackHome: () => void;
  onUpdateProfile: (updated: User) => void;
  onLogout: () => void;
  onOpenShop: () => void;
}

export const AccountDashboard: React.FC<AccountDashboardProps> = ({
  user,
  orders,
  onBackHome,
  onUpdateProfile,
  onLogout,
  onOpenShop,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [address, setAddress] = useState(user.address);
  const [saved, setSaved] = useState(false);

  const myOrders = orders.filter(
    (o) =>
      o.userId === user.id ||
      o.phone.replace(/\D/g, '') === user.phone.replace(/\D/g, '')
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      city: city.trim() || user.city,
      address: address.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 min-h-[70vh] animate-hero-up">
      <button
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-crimson-600 mb-5"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> হোমে ফিরে যান
      </button>

      {/* Account Header */}
      <div className="bg-forest-900 rounded-[24px] p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-7">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gold-400 text-forest-950 font-display font-bold text-2xl flex items-center justify-center shrink-0">
            {user.name.slice(0, 1)}
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">{user.name}</h1>
            <p className="text-xs text-canvas-300/80 mt-0.5">
              {user.email} · মোট অর্ডার: {toBnNumber(myOrders.length)} টি
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-crimson-500 text-sm font-display font-bold transition-colors"
        >
          <LogOut className="h-4 w-4" /> লগআউট
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-display font-bold transition-colors ${
            activeTab === 'orders'
              ? 'bg-forest-900 text-gold-300'
              : 'bg-white border border-canvas-200 text-forest-800 hover:bg-canvas-200/70'
          }`}
        >
          <Package className="h-4 w-4" /> আমার অর্ডারসমূহ ({toBnNumber(myOrders.length)})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-display font-bold transition-colors ${
            activeTab === 'profile'
              ? 'bg-forest-900 text-gold-300'
              : 'bg-white border border-canvas-200 text-forest-800 hover:bg-canvas-200/70'
          }`}
        >
          <UserIcon className="h-4 w-4" /> প্রোফাইল ও ঠিকানা
        </button>
      </div>

      {/* My Orders */}
      {activeTab === 'orders' ? (
        myOrders.length === 0 ? (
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
                  className="bg-white rounded-2xl border border-canvas-200 shadow-card p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-canvas-100">
                    <div>
                      <p className="font-display text-xl font-bold text-forest-900">
                        অর্ডার #{order.id}
                      </p>
                      <p className="text-xs text-forest-600">
                        ঠিকানা: {order.address}, {order.city}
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

                  {/* Items */}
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

                  {/* Mini Progress Bar */}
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
        )
      ) : (
        /* Profile Form */
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white rounded-2xl border border-canvas-200 shadow-card p-6 space-y-4"
        >
          <h3 className="font-display text-xl font-bold text-forest-900">ব্যক্তিগত তথ্য</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">নাম</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">মোবাইল নম্বর</label>
              <div className="relative">
                <Phone className="h-3.5 w-3.5 text-forest-600/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">ইমেইল</label>
              <div className="relative">
                <Mail className="h-3.5 w-3.5 text-forest-600/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  disabled
                  value={user.email}
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-canvas-200 bg-canvas-100 text-sm text-forest-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-900 mb-1">শহর / জেলা</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-900 mb-1">ডেলিভারি ঠিকানা</label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-forest-600/60 absolute left-3 top-3" />
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
            >
              তথ্য সংরক্ষণ করুন
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> সংরক্ষিত হয়েছে!
              </span>
            )}
          </div>
        </form>
      )}
    </section>
  );
};

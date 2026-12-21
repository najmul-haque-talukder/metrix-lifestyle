import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { User } from '../types';

interface AuthModalProps {
  open: boolean;
  users: User[];
  initialTab?: 'login' | 'register';
  onClose: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  users,
  initialTab = 'login',
  onClose,
  onLogin,
  onRegister,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('ঢাকা');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  if (!open) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === loginEmail.trim().toLowerCase() ||
          u.phone.replace(/\D/g, '') === loginEmail.trim().replace(/\D/g, '')) &&
        u.password === loginPassword
    );
    if (!matched) {
      setError('ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।');
      return;
    }
    onLogin(matched);
    onClose();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 4) {
      setError('সব তথ্য সঠিকভাবে পূরণ করুন (পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের)।');
      return;
    }
    const exists = users.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      setError('এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে। লগইন করুন।');
      return;
    }
    const newUser: User = {
      id: `usr-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      city: city.trim() || 'ঢাকা',
      address: address.trim(),
      role: 'customer',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onRegister(newUser);
    onClose();
  };

  const fillDemoCustomer = () => {
    setLoginEmail('customer@metrix.com');
    setLoginPassword('123456');
    setError('');
  };

  const fillDemoAdmin = () => {
    setLoginEmail('admin@metrix.com');
    setLoginPassword('metrix2026');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-forest-900 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <BrandLogo variant="light" compact />
            <h3 className="font-display text-xl font-bold mt-2">
              {tab === 'login' ? 'অ্যাকাউন্টে লগইন করুন' : 'নতুন অ্যাকাউন্ট খুলুন'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="h-9 w-9 rounded-full hover:bg-white/10 flex items-center justify-center self-start"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 p-2 bg-canvas-100 border-b border-canvas-200 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 rounded-xl font-display font-bold text-sm transition-colors ${
              tab === 'login'
                ? 'bg-white text-forest-900 shadow-sm'
                : 'text-forest-600 hover:text-forest-900'
            }`}
          >
            লগইন (Sign In)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-2 rounded-xl font-display font-bold text-sm transition-colors ${
              tab === 'register'
                ? 'bg-white text-forest-900 shadow-sm'
                : 'text-forest-600 hover:text-forest-900'
            }`}
          >
            রেজিস্টার (Sign Up)
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="px-4 py-2.5 rounded-xl bg-crimson-500/10 border border-crimson-500/30 text-crimson-600 text-xs font-medium">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  ইমেইল অথবা মোবাইল নম্বর
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="customer@metrix.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-gold-400 hover:bg-gold-500 text-forest-950 font-display font-bold text-base transition-colors"
              >
                লগইন করুন
              </button>

              {/* Quick Demo Autofill Buttons */}
              <div className="pt-3 border-t border-canvas-200 space-y-2">
                <p className="text-[11px] font-medium text-forest-600 text-center">
                  দ্রুত টেস্ট করার জন্য ডেমো লগইন
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={fillDemoCustomer}
                    className="py-2 px-3 rounded-xl bg-canvas-100 hover:bg-canvas-200 text-forest-900 text-xs font-bold border border-canvas-200 transition-colors"
                  >
                    গ্রাহক ডেমো
                  </button>
                  <button
                    type="button"
                    onClick={fillDemoAdmin}
                    className="py-2 px-3 rounded-xl bg-forest-900/5 hover:bg-forest-900/10 text-forest-900 text-xs font-bold border border-forest-900/20 inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-crimson-500" />
                    অ্যাডমিন ডেমো
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">পূর্ণ নাম *</label>
                <div className="relative">
                  <UserIcon className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full h-10 pl-10 pr-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">ইমেইল *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">মোবাইল *</label>
                  <div className="relative">
                    <Phone className="h-3.5 w-3.5 text-forest-600/70 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">শহর / জেলা</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="ঢাকা"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-900 mb-1">পাসওয়ার্ড *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="কমপক্ষে ৪ অক্ষর"
                    className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">
                  ডিফল্ট ডেলিভারি ঠিকানা
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-3" />
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বাসা নং, রোড, এলাকা..."
                    className="w-full h-10 pl-10 pr-3 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-base transition-colors"
              >
                অ্যাকাউন্ট তৈরি করুন
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

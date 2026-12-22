import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Phone, MapPin, Loader2, Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { User } from '../types';
import {
  apiLogin,
  apiRegister,
  createLocalSession,
  hashPassword,
  isApiAuthEnabled,
  saveApiSession,
  verifyPassword,
} from '../utils/auth';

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
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('ঢাকা');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  if (!open) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const identifier = loginEmail.trim();
      // 1) If PostgreSQL JWT API is configured, authenticate on the server!
      if (isApiAuthEnabled()) {
        const res = await apiLogin(identifier, loginPassword);
        if (res) {
          saveApiSession(res.user, res.token);
          onLogin(res.user);
          onClose();
          return;
        }
      }

      // 2) Salted SHA-256 constant-time verification against local users
      const matched = users.find(
        (u) =>
          u.email.toLowerCase() === identifier.toLowerCase() ||
          u.phone.replace(/\D/g, '') === identifier.replace(/\D/g, '')
      );
      if (!matched) {
        setError('ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।');
        return;
      }
      const valid = await verifyPassword(loginPassword, matched.password);
      if (!valid) {
        setError('ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।');
        return;
      }
      createLocalSession(matched);
      onLogin(matched);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('সব তথ্য সঠিকভাবে পূরণ করুন (পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের)।');
      return;
    }
    setSubmitting(true);
    try {
      // 1) Server-side bcrypt + JWT registration when VITE_API_URL is set
      if (isApiAuthEnabled()) {
        const res = await apiRegister({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
          city: city.trim() || 'ঢাকা',
          address: address.trim(),
        });
        if (res) {
          saveApiSession(res.user, res.token);
          onRegister(res.user);
          onClose();
          return;
        }
      }

      // 2) Local salted SHA-256 hashed account creation (no plain-text password stored!)
      const exists = users.some(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (exists) {
        setError('এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে। লগইন করুন।');
        return;
      }
      const hashed = await hashPassword(password);
      const newUser: User = {
        id: `usr-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password: hashed,
        city: city.trim() || 'ঢাকা',
        address: address.trim(),
        role: 'customer',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      createLocalSession(newUser);
      onRegister(newUser);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'রেজিস্ট্রেশন সম্পন্ন করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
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
                    placeholder="you@email.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600/70 hover:text-forest-900 p-1"
                  >
                    {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-full bg-gold-400 hover:bg-gold-500 disabled:opacity-60 text-forest-950 font-display font-bold text-base transition-colors inline-flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                লগইন করুন
              </button>

              <p className="text-[11px] text-center text-forest-600/80">
                {isApiAuthEnabled()
                  ? '🔒 PostgreSQL + JWT সিকিউর অথেনটিকেশন চালু'
                  : '🔒 সল্টেড SHA-256 হ্যাশ ও ২৪ ঘণ্টার সেশন সিকিউরিটি চালু'}
              </p>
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
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="কমপক্ষে ৬ অক্ষর"
                      className="w-full h-10 pl-3 pr-10 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-forest-600/70 hover:text-forest-900 p-1"
                    >
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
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
                disabled={submitting}
                className="w-full h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 disabled:opacity-60 text-white font-display font-bold text-base transition-colors inline-flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                অ্যাকাউন্ট তৈরি করুন
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

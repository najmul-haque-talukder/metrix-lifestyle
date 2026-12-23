import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { User } from '../types';
import { getCurrentDeviceLabel, getPasswordStrength } from '../utils/security';

interface AuthModalProps {
  open: boolean;
  users: User[];
  logoWhiteUrl?: string;
  initialTab?: 'login' | 'register';
  onClose: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  users,
  logoWhiteUrl,
  initialTab = 'login',
  onClose,
  onLogin,
  onRegister,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Security: failed login lockout (5 attempts -> 30s cooldown)
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);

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

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = setTimeout(() => setLockSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [lockSeconds]);

  if (!open) return null;

  const strength = getPasswordStrength(password);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setError('');

    const input = loginEmail.trim().toLowerCase();
    const inputDigits = loginEmail.trim().replace(/\D/g, '');
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === input ||
          (inputDigits.length >= 6 && u.phone.replace(/\D/g, '') === inputDigits)) &&
        u.password === loginPassword
    );

    if (!matched) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockSeconds(30);
        setFailedAttempts(0);
        setError('অতিরিক্ত ভুল চেষ্টার কারণে ৩০ সেকেন্ডের জন্য লগইন লক করা হয়েছে।');
      } else {
        setError(`ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়। (বাকি চেষ্টা: ${5 - nextFails})`);
      }
      return;
    }

    if (matched.active === false) {
      setError('এই অ্যাকাউন্টটি সাময়িকভাবে বন্ধ (Blocked) করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।');
      return;
    }

    setFailedAttempts(0);
    const deviceLabel = getCurrentDeviceLabel();
    const existingDevices = matched.devices || [];
    const updatedDevices = [
      {
        id: `dev-${Date.now().toString().slice(-5)}`,
        device: deviceLabel,
        location: matched.city || 'Bangladesh',
        lastActive: 'Active now',
        current: true,
      },
      ...existingDevices
        .map((d) => ({ ...d, current: false }))
        .filter((d) => d.device !== deviceLabel)
        .slice(0, 4),
    ];

    onLogin({ ...matched, devices: updatedDevices });
    setLoginPassword('');
    onClose();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('সব তথ্য সঠিকভাবে পূরণ করুন (পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে)।');
      return;
    }
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      setError('এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে। লগইন করুন।');
      return;
    }
    const newUser: User = {
      id: `usr-${Date.now().toString().slice(-5)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      city: city.trim() || 'ঢাকা',
      address: address.trim(),
      role: 'customer',
      active: true,
      devices: [
        {
          id: `dev-${Date.now().toString().slice(-5)}`,
          device: getCurrentDeviceLabel(),
          location: city.trim() || 'Bangladesh',
          lastActive: 'Active now',
          current: true,
        },
      ],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onRegister(newUser);
    onClose();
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
            <BrandLogo variant="light" compact customSrc={logoWhiteUrl} />
            <h3 className="font-display text-xl font-bold mt-2">
              {tab === 'login' ? 'নিরাপদ লগইন' : 'নতুন অ্যাকাউন্ট খুলুন'}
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
            <div className="px-4 py-2.5 rounded-xl bg-crimson-500/10 border border-crimson-500/30 text-crimson-600 text-xs font-medium flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {lockSeconds > 0 && (
            <div className="px-4 py-2.5 rounded-xl bg-gold-400/20 border border-gold-400/40 text-forest-900 text-xs font-bold text-center">
              নিরাপত্তার জন্য অপেক্ষা করুন: {lockSeconds} সেকেন্ড
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4" autoComplete="off">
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
                    placeholder="আপনার ইমেইল অথবা ফোন নম্বর"
                    autoComplete="username"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-600 hover:text-forest-900"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={lockSeconds > 0}
                className="w-full h-11 rounded-full bg-gold-400 hover:bg-gold-500 disabled:opacity-50 text-forest-950 font-display font-bold text-base transition-colors"
              >
                {lockSeconds > 0 ? `অপেক্ষা করুন (${lockSeconds}s)` : 'লগইন করুন'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5" autoComplete="off">
              <div>
                <label className="block text-xs font-bold text-forest-900 mb-1">পূর্ণ নাম *</label>
                <div className="relative">
                  <UserIcon className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম"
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
                    placeholder="you@domain.com"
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
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="কমপক্ষে ৬ অক্ষর"
                      className="w-full h-10 pl-3 pr-9 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-forest-600"
                    >
                      {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {password && (
                <div className="space-y-1">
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
                  <p className="text-[11px] font-medium text-forest-700">
                    পাসওয়ার্ড শক্তি: {strength.label}
                  </p>
                </div>
              )}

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

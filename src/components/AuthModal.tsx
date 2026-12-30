import React, { useEffect, useRef, useState } from 'react';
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
import {
  getCurrentDeviceLabel,
  getPasswordStrength,
  normalizeEmail,
  normalizePhone,
} from '../utils/security';
import {
  apiGoogleLogin,
  apiLogin,
  apiRegister,
  apiResetPassword,
  apiSendOtp,
  apiVerifyOtp,
  createLocalSession,
  isApiAuthEnabled,
  saveApiSession,
} from '../utils/auth';

interface AuthModalProps {
  open: boolean;
  users: User[];
  logoWhiteUrl?: string;
  initialTab?: 'login' | 'register';
  onClose: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  onResetPassword?: (userId: string, newPassword: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  users,
  logoWhiteUrl,
  initialTab = 'login',
  onClose,
  onLogin,
  onRegister,
  onResetPassword,
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot' | 'phone-otp'>(initialTab);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Phone OTP Login state
  const [otpPhone, setOtpPhone] = useState('');
  const [otpName, setOtpName] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState('');
  const [phoneOtpInput, setPhoneOtpInput] = useState('');

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotUserId, setForgotUserId] = useState<string | null>(null);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');

  // Security: failed login lockout (5 attempts -> 30s cooldown)
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state (2-step mandatory OTP verification!)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('ঢাকা');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [signupOtpSent, setSignupOtpSent] = useState('');
  const [signupOtpInput, setSignupOtpInput] = useState('');
  const [apiBusy, setApiBusy] = useState(false);

  // Google Sign-In state (Real Google Identity Services OAuth + safe fallback)
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const googleClientId = String((import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const completeGoogleRef = useRef<
    (gEmail: string, gName?: string, gPicture?: string, credential?: string) => void
  >(() => {});

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const decodeGoogleJwt = (credential: string) => {
    const payloadBase64 = credential.split('.')[1];
    return JSON.parse(
      decodeURIComponent(
        atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'))
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
    );
  };

  // Render official Google button cleanly with responsive width, one-time init & fresh callback ref
  useEffect(() => {
    if (!open || !googleClientId || tab === 'forgot' || tab === 'phone-otp') return;

    // Ensure GSI script is loaded if missing
    if (!(window as any).google?.accounts?.id && !document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }

    let attempts = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const tryRender = () => {
      const g = (window as any).google;
      if (!g?.accounts?.id || !googleBtnRef.current) return false;
      try {
        if ((window as any).__mxGsiInit !== googleClientId) {
          g.accounts.id.initialize({
            client_id: googleClientId,
            auto_select: false,
            cancel_on_tap_outside: true,
            callback: (response: { credential?: string }) => {
              if (!response?.credential) return;
              try {
                const decoded = decodeGoogleJwt(response.credential);
                if (decoded?.email) {
                  completeGoogleRef.current(
                    decoded.email,
                    decoded.name,
                    decoded.picture,
                    response.credential
                  );
                } else {
                  setError('Google অ্যাকাউন্ট থেকে ইমেইল পাওয়া যায়নি।');
                }
              } catch {
                setError('Google লগইন তথ্য পড়া যায়নি। আবার চেষ্টা করুন।');
              }
            },
          });
          (window as any).__mxGsiInit = googleClientId;
        }
        const parentW = googleBtnRef.current.parentElement?.clientWidth || 320;
        const safeWidth = Math.min(360, Math.max(230, parentW - 8));
        googleBtnRef.current.innerHTML = '';
        g.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          width: safeWidth,
          text: tab === 'login' ? 'continue_with' : 'signup_with',
        });
        return true;
      } catch {
        return false;
      }
    };

    if (!tryRender()) {
      timer = setInterval(() => {
        attempts += 1;
        if (tryRender() || attempts >= 25) {
          if (timer) clearInterval(timer);
        }
      }, 300);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [open, tab, googleClientId]);

  const completeGoogleSignIn = async (
    gEmail: string,
    gName?: string,
    gPicture?: string,
    credential?: string
  ) => {
    const cleanEmail = normalizeEmail(gEmail);
    if (isApiAuthEnabled()) {
      setApiBusy(true);
      try {
        const res = await apiGoogleLogin({
          credential,
          email: cleanEmail,
          name: gName?.trim(),
          avatarUrl: gPicture,
        });
        if (res?.user && res?.token) {
          saveApiSession(res.user, res.token);
          if (res.created) onRegister(res.user);
          else onLogin(res.user);
          setGooglePromptOpen(false);
          onClose();
        }
      } catch (err: any) {
        setError(err?.message || 'Google লগইন ব্যর্থ হয়েছে।');
      } finally {
        setApiBusy(false);
      }
      return;
    }
    const existing = users.find((u) => normalizeEmail(u.email) === cleanEmail);
    if (existing) {
      if (existing.active === false) {
        setError('এই অ্যাকাউন্টটি ব্লক করা হয়েছে।');
        return;
      }
      const updatedUser: User = {
        ...existing,
        avatarUrl: existing.avatarUrl || gPicture,
        devices: [
          {
            id: `dev-${Date.now().toString().slice(-5)}`,
            device: `${getCurrentDeviceLabel()} (Google)`,
            location: existing.city || 'Bangladesh',
            lastActive: 'Active now',
            current: true,
          },
          ...(existing.devices || []).map((d) => ({ ...d, current: false })).slice(0, 3),
        ],
      };
      createLocalSession(updatedUser);
      onLogin(updatedUser);
    } else {
      const newGoogleUser: User = {
        id: `usr-g-${Date.now().toString().slice(-5)}`,
        name: gName?.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        phone: '',
        password: `google_oauth_${Date.now()}`,
        city: 'ঢাকা',
        address: '',
        avatarUrl: gPicture,
        role: 'customer',
        active: true,
        devices: [
          {
            id: `dev-${Date.now().toString().slice(-5)}`,
            device: `${getCurrentDeviceLabel()} (Google)`,
            location: 'Bangladesh',
            lastActive: 'Active now',
            current: true,
          },
        ],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      createLocalSession(newGoogleUser);
      onRegister(newGoogleUser);
    }
    setGooglePromptOpen(false);
    onClose();
  };
  completeGoogleRef.current = completeGoogleSignIn;

  const handleTriggerGoogleOAuth = () => {
    setError('');
    const g = (window as any).google;
    if (googleClientId && g?.accounts?.id) {
      try {
        g.accounts.id.prompt();
        return;
      } catch {
        // Fallback below if blocked
      }
    }
    setGooglePromptOpen(true);
  };

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError('');
      setGooglePromptOpen(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = setTimeout(() => setLockSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [lockSeconds]);

  if (!open) return null;

  const strength = getPasswordStrength(password);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0 || apiBusy) return;
    setError('');

    const input = loginEmail.trim().toLowerCase();
    const inputNormPhone = normalizePhone(loginEmail);
    if (input.includes('@') && !EMAIL_REGEX.test(input)) {
      setError('সঠিক ইমেইল ফরম্যাট লিখুন (যেমন: name@example.com)।');
      return;
    }

    // Live PostgreSQL + JWT Login when VITE_API_URL is configured
    if (isApiAuthEnabled()) {
      setApiBusy(true);
      try {
        const res = await apiLogin(input, loginPassword);
        if (res?.user && res?.token) {
          saveApiSession(res.user, res.token);
          onLogin(res.user);
          setLoginPassword('');
          onClose();
        }
      } catch (err: any) {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          setLockSeconds(30);
          setFailedAttempts(0);
          setError('অতিরিক্ত ভুল চেষ্টার কারণে ৩০ সেকেন্ডের জন্য লগইন লক করা হয়েছে।');
        } else {
          setError(err?.message || 'ইমেইল/ফোন অথবা পাসওয়ার্ড সঠিক নয়।');
        }
      } finally {
        setApiBusy(false);
      }
      return;
    }
    const matched = users.find(
      (u) =>
        (normalizeEmail(u.email) === input ||
          (inputNormPhone.length >= 9 && normalizePhone(u.phone) === inputNormPhone)) &&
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

    const loggedInUser = { ...matched, devices: updatedDevices };
    createLocalSession(loggedInUser);
    onLogin(loggedInUser);
    setLoginPassword('');
    onClose();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (apiBusy) return;
    setError('');
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('সব তথ্য সঠিকভাবে পূরণ করুন (পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে)।');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('সঠিক ইমেইল ঠিকানা লিখুন (যেমন: name@gmail.com)।');
      return;
    }
    const normEmail = normalizeEmail(email);
    const normPhone = normalizePhone(phone);

    // Live PostgreSQL + 100% FREE Email OTP Registration (via Gmail SMTP)
    if (isApiAuthEnabled()) {
      setApiBusy(true);
      try {
        if (!signupOtpSent) {
          const otpRes = await apiSendOtp(normEmail, 'email', 'register');
          setSignupOtpSent('sent');
          setSignupOtpInput('');
          setSuccessMsg(
            otpRes.delivered
              ? `আপনার ইমেইলে (${normEmail}) ৬ সংখ্যার ফ্রি OTP পাঠানো হয়েছে! (ইনবক্স/স্প্যাম চেক করুন)`
              : `OTP তৈরি হয়েছে (${normEmail})। ${otpRes.devOtp ? `(Dev OTP: ${otpRes.devOtp})` : 'ইমেইল চেক করুন।'}`
          );
          return;
        }
        const verified = await apiVerifyOtp(normEmail, 'email', 'register', signupOtpInput.trim());
        const reg = await apiRegister({
          name: name.trim(),
          email: normEmail,
          phone: normPhone,
          password,
          city: city.trim() || 'ঢাকা',
          address: address.trim(),
          verificationId: verified.verificationId,
        });
        if (reg?.user && reg?.token) {
          saveApiSession(reg.user, reg.token);
          onRegister(reg.user);
          setSignupOtpSent('');
          setSignupOtpInput('');
          setSuccessMsg('');
          onClose();
        }
      } catch (err: any) {
        setError(err?.message || 'রেজিস্ট্রেশন সম্পন্ন হয়নি। আবার চেষ্টা করুন।');
      } finally {
        setApiBusy(false);
      }
      return;
    }
    const emailExists = users.some((u) => normalizeEmail(u.email) === normEmail);
    if (emailExists) {
      setError('এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে। অনুগ্রহ করে লগইন করুন।');
      return;
    }
    const phoneExists =
      normPhone.length >= 9 && users.some((u) => normalizePhone(u.phone) === normPhone);
    if (phoneExists) {
      setError('এই মোবাইল নম্বর দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে। অনুগ্রহ করে লগইন করুন।');
      return;
    }

    // Step 1: require 6-digit EMAIL OTP before creating ANY new account
    if (!signupOtpSent) {
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      setSignupOtpSent(otp);
      setSignupOtpInput('');
      setSuccessMsg(`ইমেইল ভেরিফিকেশন OTP পাঠানো হয়েছে (${normEmail})! (ডেমো কোড: ${otp})`);
      return;
    }

    // Step 2: verify exact OTP before account creation
    if (signupOtpInput.trim() !== signupOtpSent) {
      setError('সঠিক ৬ সংখ্যার ইমেইল OTP কোড দিন।');
      return;
    }

    const newUser: User = {
      id: `usr-${Date.now().toString().slice(-5)}`,
      name: name.trim(),
      email: normEmail,
      phone: phone.trim(),
      password,
      city: city.trim() || 'ঢাকা',
      address: address.trim(),
      role: 'customer',
      active: true,
      emailVerified: true,
      authProvider: 'password',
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
    createLocalSession(newUser);
    onRegister(newUser);
    setSignupOtpSent('');
    setSignupOtpInput('');
    setSuccessMsg('');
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
              {tab === 'login'
                ? 'নিরাপদ লগইন'
                : tab === 'phone-otp'
                ? 'মোবাইল নম্বর দিয়ে লগইন'
                : tab === 'forgot'
                ? 'পাসওয়ার্ড রিসেট করুন'
                : 'নতুন অ্যাকাউন্ট খুলুন'}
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
        <div className="grid grid-cols-2 p-2 bg-canvas-100 border-b border-canvas-200 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
              setSuccessMsg('');
              setSignupOtpSent('');
              setSignupOtpInput('');
              setGooglePromptOpen(false);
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
              setSuccessMsg('');
              setSignupOtpSent('');
              setSignupOtpInput('');
              setGooglePromptOpen(false);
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
          {successMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              {successMsg}
            </div>
          )}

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
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccessMsg('');
                      setForgotUserId(null);
                      setGeneratedOtp('');
                      setTab('forgot');
                    }}
                    className="text-xs font-bold text-crimson-600 hover:underline"
                  >
                    পাসওয়ার্ড ভুলে গেছেন?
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

              <div className="relative py-1 flex items-center">
                <div className="flex-1 border-t border-canvas-200" />
                <span className="px-3 text-[11px] text-forest-600">অথবা</span>
                <div className="flex-1 border-t border-canvas-200" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  setPhoneOtpSent('');
                  setPhoneOtpInput('');
                  setTab('phone-otp');
                }}
                className="w-full h-11 rounded-full bg-forest-900 hover:bg-forest-800 text-gold-300 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="h-4 w-4" />
                মোবাইল নম্বর (OTP) দিয়ে লগইন করুন
              </button>

              {googleClientId ? (
                <div ref={googleBtnRef} className="w-full flex justify-center min-h-[44px]" />
              ) : (
                <button
                  type="button"
                  onClick={handleTriggerGoogleOAuth}
                  className="w-full h-11 rounded-full border border-canvas-300 bg-white hover:bg-canvas-50 text-forest-900 font-display font-bold text-sm inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google দিয়ে চালিয়ে যান
                </button>
              )}
            </form>
          ) : tab === 'phone-otp' ? (
            <div className="space-y-4">
              {!phoneOtpSent ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setError('');
                    const cleanPhone = normalizePhone(otpPhone);
                    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
                      setError('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
                      return;
                    }
                    const otp = String(Math.floor(100000 + Math.random() * 900000));
                    setPhoneOtpSent(otp);
                    setSuccessMsg(`আপনার নম্বরে OTP পাঠানো হয়েছে! (ডেমো কোড: ${otp})`);
                  }}
                  className="space-y-3.5"
                >
                  <p className="text-xs text-forest-600 leading-relaxed">
                    পাসওয়ার্ড ছাড়াই আপনার মোবাইল নম্বর দিয়ে ৬ সংখ্যার OTP-এর মাধ্যমে দ্রুত লগইন বা নতুন অ্যাকাউন্ট খুলুন।
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      মোবাইল নম্বর *
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-forest-600/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      আপনার নাম (নতুন অ্যাকাউন্টের জন্য, ঐচ্ছিক)
                    </label>
                    <input
                      value={otpName}
                      onChange={(e) => setOtpName(e.target.value)}
                      placeholder="আপনার নাম"
                      className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 rounded-full bg-forest-900 hover:bg-crimson-500 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
                  >
                    OTP কোড পাঠান
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('login');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="w-full py-1.5 text-xs font-bold text-forest-700 hover:underline"
                  >
                    ← ইমেইল লগইনে ফিরে যান
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setError('');
                    if (phoneOtpInput.trim() !== phoneOtpSent) {
                      setError('OTP কোডটি সঠিক নয়। আবার চেষ্টা করুন।');
                      return;
                    }
                    const cleanPhone = normalizePhone(otpPhone);
                    const existing = users.find((u) => normalizePhone(u.phone) === cleanPhone);
                    if (existing) {
                      if (existing.active === false) {
                        setError('এই অ্যাকাউন্টটি ব্লক করা হয়েছে।');
                        return;
                      }
                      const updated: User = {
                        ...existing,
                        devices: [
                          {
                            id: `dev-${Date.now().toString().slice(-5)}`,
                            device: `${getCurrentDeviceLabel()} (Phone OTP)`,
                            location: existing.city || 'Bangladesh',
                            lastActive: 'Active now',
                            current: true,
                          },
                          ...(existing.devices || []).map((d) => ({ ...d, current: false })).slice(0, 3),
                        ],
                      };
                      createLocalSession(updated);
                      onLogin(updated);
                    } else {
                      const created: User = {
                        id: `usr-p-${Date.now().toString().slice(-5)}`,
                        name: otpName.trim() || `গ্রাহক ${cleanPhone.slice(-4)}`,
                        email: `${cleanPhone}@phone.metrix.local`,
                        phone: cleanPhone,
                        password: `phone_otp_${Date.now()}`,
                        city: 'ঢাকা',
                        address: '',
                        role: 'customer',
                        active: true,
                        devices: [
                          {
                            id: `dev-${Date.now().toString().slice(-5)}`,
                            device: `${getCurrentDeviceLabel()} (Phone OTP)`,
                            location: 'Bangladesh',
                            lastActive: 'Active now',
                            current: true,
                          },
                        ],
                        createdAt: new Date().toISOString().slice(0, 10),
                      };
                      createLocalSession(created);
                      onRegister(created);
                    }
                    setPhoneOtpSent('');
                    setPhoneOtpInput('');
                    onClose();
                  }}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      ৬ সংখ্যার OTP কোড ({normalizePhone(otpPhone)})
                    </label>
                    <input
                      required
                      value={phoneOtpInput}
                      onChange={(e) => setPhoneOtpInput(e.target.value)}
                      placeholder="123456"
                      className="w-full h-11 px-4 rounded-xl border border-canvas-300 text-base tracking-[0.25em] font-bold text-center"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm"
                  >
                    যাচাই করে লগইন করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneOtpSent('');
                      setPhoneOtpInput('');
                      setSuccessMsg('');
                    }}
                    className="w-full py-1 text-xs font-bold text-forest-700 hover:underline"
                  >
                    নম্বর পরিবর্তন করুন
                  </button>
                </form>
              )}
            </div>
          ) : tab === 'forgot' ? (
            <div className="space-y-4">
              {!forgotUserId ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (apiBusy) return;
                    setError('');
                    setSuccessMsg('');
                    const input = forgotIdentifier.trim().toLowerCase();

                    // Real PostgreSQL + Free Gmail SMTP OTP password reset
                    if (isApiAuthEnabled()) {
                      if (!EMAIL_REGEX.test(input)) {
                        setError('সঠিক রেজিস্টার্ড ইমেইল ঠিকানা দিন (যেমন: name@gmail.com)।');
                        return;
                      }
                      setApiBusy(true);
                      try {
                        const otpRes = await apiSendOtp(input, 'email', 'reset_password');
                        setForgotUserId('api_pending');
                        setEnteredOtp('');
                        setResetNewPass('');
                        setResetConfirmPass('');
                        setSuccessMsg(
                          otpRes.delivered
                            ? `আপনার ইমেইলে (${input}) ৬ সংখ্যার পাসওয়ার্ড রিসেট OTP পাঠানো হয়েছে! (ইনবক্স/স্প্যাম চেক করুন)`
                            : `OTP তৈরি হয়েছে (${input})। ${otpRes.devOtp ? `(Dev OTP: ${otpRes.devOtp})` : 'ইমেইল চেক করুন।'}`
                        );
                      } catch (err: any) {
                        setError(err?.message || 'OTP পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
                      } finally {
                        setApiBusy(false);
                      }
                      return;
                    }

                    // Offline local preview mode
                    const digits = forgotIdentifier.trim().replace(/\D/g, '');
                    const matched = users.find(
                      (u) =>
                        u.email.toLowerCase() === input ||
                        (digits.length >= 6 && u.phone.replace(/\D/g, '') === digits)
                    );
                    if (!matched) {
                      setError('এই ইমেইল বা মোবাইল নম্বর দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি।');
                      return;
                    }
                    const otp = String(Math.floor(100000 + Math.random() * 900000));
                    setGeneratedOtp(otp);
                    setForgotUserId(matched.id);
                    setEnteredOtp('');
                    setResetNewPass('');
                    setResetConfirmPass('');
                    setSuccessMsg(`যাচাইকরণ কোড (OTP) পাঠানো হয়েছে! (ডেমো কোড: ${otp})`);
                  }}
                  className="space-y-3.5"
                >
                  <p className="text-xs text-forest-600 leading-relaxed">
                    {isApiAuthEnabled()
                      ? 'আপনার রেজিস্টার্ড ইমেইল দিন—আমরা আপনার ইনবক্সে ৬ সংখ্যার একটি ফ্রি OTP কোড পাঠাবো।'
                      : 'আপনার রেজিস্টার্ড ইমেইল অথবা মোবাইল নম্বর দিন—আমরা একটি ৬ সংখ্যার OTP কোড পাঠাবো।'}
                  </p>
                  <input
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder={isApiAuthEnabled() ? 'Enter your email' : 'Enter your email or phone'}
                    className="w-full h-11 px-4 rounded-xl border border-canvas-300 text-sm focus:outline-none focus:border-forest-900"
                  />
                  <button
                    type="submit"
                    disabled={apiBusy}
                    className="w-full h-11 rounded-full bg-forest-900 hover:bg-crimson-500 disabled:opacity-60 text-gold-300 hover:text-white font-display font-bold text-sm transition-colors"
                  >
                    {apiBusy ? 'OTP পাঠানো হচ্ছে...' : 'OTP কোড পাঠান'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('login');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="w-full py-1.5 text-xs font-bold text-forest-700 hover:underline"
                  >
                    ← লগইনে ফিরে যান
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (apiBusy) return;
                    setError('');
                    if (resetNewPass.length < 6) {
                      setError('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
                      return;
                    }
                    if (resetNewPass !== resetConfirmPass) {
                      setError('নতুন পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মেলেনি।');
                      return;
                    }

                    // Live PostgreSQL password reset after real OTP verification
                    if (isApiAuthEnabled() && forgotUserId === 'api_pending') {
                      const cleanEmail = forgotIdentifier.trim().toLowerCase();
                      setApiBusy(true);
                      try {
                        const verified = await apiVerifyOtp(
                          cleanEmail,
                          'email',
                          'reset_password',
                          enteredOtp.trim()
                        );
                        await apiResetPassword({
                          identifier: cleanEmail,
                          verificationId: verified.verificationId,
                          newPassword: resetNewPass,
                        });
                        setForgotUserId(null);
                        setEnteredOtp('');
                        setResetNewPass('');
                        setResetConfirmPass('');
                        setGeneratedOtp('');
                        setTab('login');
                        setSuccessMsg(
                          '✓ পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।'
                        );
                      } catch (err: any) {
                        setError(err?.message || 'OTP সঠিক নয় অথবা পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে।');
                      } finally {
                        setApiBusy(false);
                      }
                      return;
                    }

                    if (enteredOtp.trim() !== generatedOtp) {
                      setError('OTP কোডটি সঠিক নয়।');
                      return;
                    }
                    if (onResetPassword) {
                      onResetPassword(forgotUserId, resetNewPass);
                    }
                    setForgotUserId(null);
                    setEnteredOtp('');
                    setResetNewPass('');
                    setResetConfirmPass('');
                    setGeneratedOtp('');
                    setTab('login');
                    setSuccessMsg('✓ পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।');
                  }}
                  className="space-y-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-forest-900">৬ সংখ্যার OTP কোড</label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotUserId(null);
                          setEnteredOtp('');
                          setSuccessMsg('');
                        }}
                        className="text-[11px] font-bold text-crimson-600 hover:underline"
                      >
                        ইমেইল পরিবর্তন / পুনরায় পাঠান
                      </button>
                    </div>
                    <input
                      required
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm tracking-[0.25em] font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">নতুন পাসওয়ার্ড</label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        placeholder="কমপক্ষে ৬ অক্ষর"
                        className="w-full h-10 pl-3 pr-9 rounded-xl border border-canvas-300 text-sm"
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
                  <div>
                    <label className="block text-xs font-bold text-forest-900 mb-1">
                      নতুন পাসওয়ার্ড নিশ্চিত করুন
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={resetConfirmPass}
                      onChange={(e) => setResetConfirmPass(e.target.value)}
                      placeholder="একই পাসওয়ার্ড আবার লিখুন"
                      className="w-full h-10 px-3 rounded-xl border border-canvas-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={apiBusy}
                    className="w-full h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 text-white font-display font-bold text-sm"
                  >
                    নতুন পাসওয়ার্ড সেট করুন
                  </button>
                </form>
              )}
            </div>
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
                    className={`w-full h-10 px-3 rounded-xl border text-sm focus:outline-none ${
                      email
                        ? EMAIL_REGEX.test(email.trim())
                          ? 'border-emerald-500 focus:border-emerald-600'
                          : 'border-crimson-500 focus:border-crimson-600'
                        : 'border-canvas-300 focus:border-forest-900'
                    }`}
                  />
                  {email && (
                    <p
                      className={`text-[10px] font-bold mt-1 ${
                        EMAIL_REGEX.test(email.trim()) ? 'text-emerald-700' : 'text-crimson-600'
                      }`}
                    >
                      {EMAIL_REGEX.test(email.trim())
                        ? '✓ সঠিক ইমেইল — OTP পাঠানো যাবে'
                        : 'সঠিক ইমেইল ফরম্যাট দিন (যেমন: name@gmail.com)'}
                    </p>
                  )}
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

              {signupOtpSent && (
                <div className="p-4 rounded-2xl bg-gold-400/15 border border-gold-400/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-forest-900">
                      ৬ সংখ্যার OTP কোড দিন *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setSignupOtpSent('');
                        setSignupOtpInput('');
                        setSuccessMsg('');
                      }}
                      className="text-[11px] font-bold text-crimson-600 hover:underline"
                    >
                      তথ্য পরিবর্তন করুন
                    </button>
                  </div>
                  <input
                    required
                    value={signupOtpInput}
                    onChange={(e) => setSignupOtpInput(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 px-4 rounded-xl bg-white border border-canvas-300 text-base tracking-[0.25em] font-bold text-center focus:outline-none focus:border-forest-900"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={apiBusy}
                className="w-full h-11 rounded-full bg-crimson-500 hover:bg-crimson-600 disabled:opacity-60 text-white font-display font-bold text-base transition-colors"
              >
                {apiBusy
                  ? signupOtpSent
                    ? 'OTP যাচাই হচ্ছে...'
                    : 'ইমেইলে OTP পাঠানো হচ্ছে...'
                  : signupOtpSent
                  ? 'OTP যাচাই করে অ্যাকাউন্ট খুলুন'
                  : 'ইমেইলে OTP পাঠিয়ে এগিয়ে যান'}
              </button>

              {googleClientId ? (
                <div ref={googleBtnRef} className="w-full flex justify-center min-h-[44px]" />
              ) : (
                <button
                  type="button"
                  onClick={handleTriggerGoogleOAuth}
                  className="w-full h-11 rounded-full border border-canvas-300 bg-white hover:bg-canvas-50 text-forest-900 font-display font-bold text-sm inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google দিয়ে সাইন আপ করুন
                </button>
              )}
            </form>
          )}

          {/* Quick Google Sign-In Dialog */}
          {googlePromptOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const gEmail = googleEmail.trim().toLowerCase();
                if (!EMAIL_REGEX.test(gEmail)) {
                  setError('সঠিক Google/Gmail ইমেইল লিখুন।');
                  return;
                }
                completeGoogleSignIn(gEmail, googleName.trim());
              }}
              className="p-4 rounded-2xl bg-canvas-100 border border-canvas-200 space-y-2.5"
            >
              <p className="text-xs font-bold text-forest-900">আপনার Google অ্যাকাউন্ট দিন</p>
              <input
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full h-9 px-3 rounded-lg bg-white border border-canvas-300 text-xs"
              />
              <input
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="আপনার নাম (ঐচ্ছিক)"
                className="w-full h-9 px-3 rounded-lg bg-white border border-canvas-300 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGooglePromptOpen(false)}
                  className="px-3 py-1.5 rounded-full text-xs text-forest-700"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-forest-900 text-gold-300 text-xs font-bold"
                >
                  চালিয়ে যান
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

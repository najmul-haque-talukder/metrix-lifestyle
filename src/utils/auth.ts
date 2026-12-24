import { User, UserRole } from '../types';

const API_URL = (import.meta as any).env?.VITE_API_URL?.replace(/\/$/, '') || '';
const SESSION_KEY = 'metrix_session_v2';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface AuthSession {
  userId: string;
  role: UserRole;
  token: string;
  expiresAt: number;
}

export function isApiAuthEnabled(): boolean {
  return Boolean(API_URL);
}

export function getApiUrl(): string {
  return API_URL;
}

/** Generate cryptographically random hex salt */
function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Salted SHA-256 hash using Web Crypto API (never stores plain-text passwords) */
export async function hashPassword(plain: string, existingSalt?: string): Promise<string> {
  const salt = existingSalt || randomHex(16);
  const enc = new TextEncoder();
  const data = enc.encode(`${salt}:${plain}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return `sha256:${salt}:${hex}`;
}

/** Verifies password against salted SHA-256 hash (also supports legacy seed fallback offline) */
export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256:')) {
    const [, salt] = stored.split(':');
    const computed = await hashPassword(plain, salt);
    if (computed.length !== stored.length) return false;
    let diff = 0;
    for (let i = 0; i < computed.length; i++) {
      diff |= computed.charCodeAt(i) ^ stored.charCodeAt(i);
    }
    return diff === 0;
  }
  return plain === stored;
}

export function createLocalSession(user: User): AuthSession {
  const session: AuthSession = {
    userId: user.id,
    role: user.role,
    token: `mx_sess_${randomHex(24)}`,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function saveApiSession(user: User, token: string): AuthSession {
  const session: AuthSession = {
    userId: user.id,
    role: user.role,
    token,
    expiresAt: Date.now() + 7 * SESSION_TTL_MS,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getActiveSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (!session?.token || !session.expiresAt || Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function clearAuthSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

/** Authenticated fetch wrapper that attaches JWT Bearer token automatically */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const session = getActiveSession();
  const headers = new Headers(init.headers || {});
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.token && !session.token.startsWith('mx_sess_')) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }
  return fetch(`${API_URL}${path}`, { ...init, headers });
}

/** Send real 6-digit OTP via PostgreSQL API + SMS gateway */
export async function apiSendOtp(
  identifier: string,
  channel: 'phone' | 'email',
  purpose: 'register' | 'login' | 'reset_password'
): Promise<{ ok: boolean; delivered: boolean; devOtp?: string; expiresInSeconds: number }> {
  const res = await fetch(`${API_URL}/api/auth/otp/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, channel, purpose }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'OTP পাঠাতে সমস্যা হয়েছে');
  return data;
}

/** Verify 6-digit OTP and get a one-time verificationId */
export async function apiVerifyOtp(
  identifier: string,
  channel: 'phone' | 'email',
  purpose: 'register' | 'login' | 'reset_password',
  code: string
): Promise<{ ok: boolean; verificationId: string; identifier: string }> {
  const res = await fetch(`${API_URL}/api/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, channel, purpose, code }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'OTP কোডটি সঠিক নয়');
  return data;
}

/** Live PostgreSQL + JWT API Login */
export async function apiLogin(
  identifier: string,
  password: string
): Promise<{ user: User; token: string } | null> {
  if (!API_URL) return null;
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: identifier, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Invalid email/phone or password');
  }
  return res.json();
}

/** Live PostgreSQL + JWT API Registration (enforces verified OTP) */
export async function apiRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  city: string;
  address: string;
  verificationId?: string;
  otpCode?: string;
}): Promise<{ user: User; token: string } | null> {
  if (!API_URL) return null;
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Registration failed');
  }
  return res.json();
}

/** Server-verified Google OAuth login/signup */
export async function apiGoogleLogin(payload: {
  credential?: string;
  email?: string;
  name?: string;
  avatarUrl?: string;
}): Promise<{ user: User; token: string; created: boolean } | null> {
  if (!API_URL) return null;
  const res = await fetch(`${API_URL}/api/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Google login failed');
  return data;
}

/** Reset password after OTP verification */
export async function apiResetPassword(payload: {
  identifier: string;
  verificationId: string;
  newPassword: string;
}): Promise<{ ok: boolean; user: User }> {
  const res = await fetch(`${API_URL}/api/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Password reset failed');
  return data;
}

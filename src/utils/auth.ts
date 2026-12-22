import { User } from '../types';

const API_URL = (import.meta as any).env?.VITE_API_URL?.replace(/\/$/, '') || '';
const SESSION_KEY = 'metrix_session_v2';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface AuthSession {
  userId: string;
  role: 'customer' | 'admin';
  token: string;
  expiresAt: number;
}

export function isApiAuthEnabled(): boolean {
  return Boolean(API_URL);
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

/** Verifies password against salted SHA-256 hash (also migrates legacy plain-text once) */
export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith('sha256:')) {
    const [, salt] = stored.split(':');
    const computed = await hashPassword(plain, salt);
    // Constant-time compare
    if (computed.length !== stored.length) return false;
    let diff = 0;
    for (let i = 0; i < computed.length; i++) {
      diff |= computed.charCodeAt(i) ^ stored.charCodeAt(i);
    }
    return diff === 0;
  }
  // Legacy plain-text fallback for existing localStorage seed accounts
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

/** Optional live PostgreSQL + JWT API Login */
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

/** Optional live PostgreSQL + JWT API Registration */
export async function apiRegister(payload: {
  name: string;
  email: string;
  phone: string;
  password: string;
  city: string;
  address: string;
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

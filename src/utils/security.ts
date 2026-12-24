export function getCurrentDeviceLabel(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(ua);
  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /Mac OS X/i.test(ua)
    ? 'macOS'
    : /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad/i.test(ua)
    ? 'iOS'
    : 'Linux';
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua)
    ? 'Chrome'
    : /Firefox\//i.test(ua)
    ? 'Firefox'
    : /Safari\//i.test(ua)
    ? 'Safari'
    : 'Browser';
  return `${browser} · ${os}${isMobile ? ' (Mobile)' : ' (Desktop)'}`;
}

export function normalizeEmail(email: string): string {
  return (email || '').trim().toLowerCase();
}

/** Normalize Bangladeshi phone numbers (strips +88, spaces, dashes) for reliable dedupe */
export function normalizePhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length >= 13) {
    return digits.slice(2); // e.g. 88017... -> 017...
  }
  return digits;
}

/** Remove duplicate users by normalized email or phone (keeps first/admin record) */
export function dedupeUsers<T extends { email: string; phone: string; role?: string }>(
  list: T[]
): T[] {
  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();
  // Prioritize admin/staff records first so they are never dropped
  const sorted = [...list].sort((a, b) => {
    const rank = (r?: string) => (r === 'admin' ? 0 : r === 'staff' ? 1 : 2);
    return rank(a.role) - rank(b.role);
  });
  const result: T[] = [];
  for (const u of sorted) {
    const emailKey = normalizeEmail(u.email);
    const phoneKey = normalizePhone(u.phone);
    if (emailKey && seenEmails.has(emailKey)) continue;
    if (phoneKey.length >= 9 && seenPhones.has(phoneKey)) continue;
    if (emailKey) seenEmails.add(emailKey);
    if (phoneKey.length >= 9) seenPhones.add(phoneKey);
    result.push(u);
  }
  return result;
}

export function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: 'দুর্বল / Weak', color: 'bg-crimson-500' };
  if (score <= 3) return { score, label: 'মাঝারি / Medium', color: 'bg-gold-500' };
  return { score, label: 'শক্তিশালী / Strong', color: 'bg-emerald-500' };
}

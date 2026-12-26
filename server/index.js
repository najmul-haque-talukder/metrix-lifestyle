import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

dotenv.config();

const { Pool } = pg;
const app = express();
const PORT = Number(process.env.PORT || 5000);
const IS_PROD = process.env.NODE_ENV === 'production';
const OTP_TTL_MINUTES = 5;

if (IS_PROD && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24)) {
  console.error('FATAL: JWT_SECRET (min 24 chars) is required in production.');
  process.exit(1);
}
const JWT_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

if (!process.env.DATABASE_URL) {
  console.warn('WARNING: DATABASE_URL is not set. PostgreSQL queries will fail until configured.');
}

// Strict CORS allowlist (comma-separated origins in .env)
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
});
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '8mb' }));

// Lightweight in-memory rate limiter for auth/OTP endpoints (no extra deps)
const rateBuckets = new Map();
function rateLimit({ windowMs = 60_000, max = 15, message = 'Too many requests. Try again later.' }) {
  return (req, res, next) => {
    const key = `${req.path}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > bucket.resetAt) {
      bucket.count = 0;
      bucket.resetAt = now + windowMs;
    }
    bucket.count += 1;
    rateBuckets.set(key, bucket);
    if (bucket.count > max) {
      return res.status(429).json({ error: message });
    }
    next();
  };
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function normalizePhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length === 13) return `0${digits.slice(3)}`;
  if (digits.length === 10 && digits.startsWith('1')) return `0${digits}`;
  return digits;
}

function hashOtp(code = '') {
  return crypto.createHash('sha256').update(`${JWT_SECRET}:${String(code).trim()}`).digest('hex');
}

function safeEqualHex(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

async function sendEmailOtp(toEmail, code, purpose = 'Account Verification') {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const fromName = process.env.SMTP_FROM_NAME || 'Metrix Lifestyle';

  if (user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    const subject = `Your Metrix Lifestyle OTP Code: ${code}`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:16px;background:#ffffff;">
        <h2 style="color:#0d1f1b;margin:0 0 8px;">Metrix Lifestyle</h2>
        <p style="color:#374151;font-size:14px;margin:0 0 18px;">
          আপনার <strong>${purpose}</strong>-এর জন্য ৬ সংখ্যার OTP কোড:
        </p>
        <div style="background:#f4f5f2;border:1px dashed #0d1f1b;border-radius:12px;padding:16px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#0d1f1b;">
          ${code}
        </div>
        <p style="color:#6b7280;font-size:12px;margin:18px 0 0;">
          এই কোডটি <strong>${OTP_TTL_MINUTES} মিনিটের</strong> জন্য বৈধ। কারো সাথে শেয়ার করবেন না।
        </p>
      </div>
    `;
    await transporter.sendMail({
      from: `"${fromName}" <${user}>`,
      to: toEmail,
      subject,
      html,
      text: `Your Metrix Lifestyle OTP code is ${code}. Valid for ${OTP_TTL_MINUTES} minutes.`,
    });
    return { sent: true, provider: host };
  }

  if (IS_PROD) {
    throw new Error('Free Email OTP not configured (set SMTP_USER and SMTP_PASS in server/.env).');
  }
  console.log(`[DEV EMAIL OTP] ${toEmail} -> ${code} (${purpose})`);
  return { sent: false, provider: 'dev_console' };
}

async function sendSmsOtp(phone, code, purpose = 'verification') {
  const apiKey = process.env.BULKSMSBD_API_KEY;
  const senderId = process.env.BULKSMSBD_SENDER_ID;
  const message = `Metrix Lifestyle OTP (${purpose}): ${code}. Valid for ${OTP_TTL_MINUTES} minutes. Do not share this code.`;

  if (apiKey && senderId) {
    const number = phone.startsWith('01') ? `88${phone}` : phone;
    const url = `http://bulksmsbd.net/api/smsapi?api_key=${encodeURIComponent(
      apiKey
    )}&type=text&number=${encodeURIComponent(number)}&senderid=${encodeURIComponent(
      senderId
    )}&message=${encodeURIComponent(message)}`;
    const resp = await fetch(url);
    const body = await resp.text().catch(() => '');
    if (!resp.ok) {
      throw new Error(`SMS gateway error (${resp.status}): ${body.slice(0, 120)}`);
    }
    return { sent: true, provider: 'bulksmsbd' };
  }

  if (IS_PROD) {
    throw new Error('SMS gateway is not configured (set BULKSMSBD_API_KEY & BULKSMSBD_SENDER_ID).');
  }
  console.log(`[DEV OTP] ${phone} -> ${code} (${purpose})`);
  return { sent: false, provider: 'dev_console' };
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.auth || (req.auth.role !== 'admin' && req.auth.role !== 'staff')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function requireSuperAdmin(req, res, next) {
  if (!req.auth || req.auth.role !== 'admin') {
    return res.status(403).json({ error: 'Super Admin access required' });
  }
  next();
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    altPhone: row.alt_phone || '',
    city: row.city || 'ঢাকা',
    address: row.address || '',
    gender: row.gender || '',
    dob: row.dob || '',
    preferredSize: row.preferred_size || 'L',
    avatarUrl: row.avatar_url || undefined,
    role: row.role,
    active: row.active !== false,
    permissions: row.permissions || [],
    devices: row.devices || [],
    phoneVerified: !!row.phone_verified,
    emailVerified: !!row.email_verified,
    authProvider: row.auth_provider || 'password',
    createdAt: row.created_at,
  };
}

function mapProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle || '',
    category: row.category,
    price: row.price,
    comparePrice: row.compare_price ?? undefined,
    badge: row.badge || undefined,
    fabric: row.fabric || '',
    fit: row.fit || '',
    description: row.description || '',
    image: row.image,
    sizes: row.sizes || [],
    colors: row.colors || [],
    stock: row.stock,
    featured: !!row.featured,
    hangingRack: row.hanging_rack !== false,
    soldCount: row.sold_count ?? 0,
    rating: Number(row.rating ?? 5.0),
    createdAt: row.created_at,
  };
}

function mapOrderRow(row, items = []) {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    customerName: row.customer_name,
    email: row.email || undefined,
    phone: row.phone,
    address: row.address,
    city: row.city,
    deliveryZone: row.delivery_zone,
    paymentMethod: row.payment_method,
    trxId: row.trx_id || undefined,
    subtotal: row.subtotal,
    deliveryCharge: row.delivery_charge,
    discount: row.discount,
    total: row.total,
    status: row.status,
    notes: row.notes || undefined,
    confirmationEmailSent: !!row.confirmation_email_sent,
    confirmationEmailSentAt: row.confirmation_email_sent_at || undefined,
    createdAt: row.created_at,
    items: items.map((it) => ({
      productId: it.product_id,
      name: it.product_name,
      image: it.image,
      price: it.price,
      size: it.size,
      color: it.color,
      qty: it.qty,
    })),
  };
}

function mapSettingsRow(row, coupons = []) {
  const mappedCoupons = coupons.map((c) => ({
    code: c.code,
    percent: c.percent,
    minOrder: c.min_order,
    active: c.active !== false,
  }));
  if (!row) return { coupons: mappedCoupons };
  return {
    brandName: row.brand_name,
    tagline: row.tagline,
    announcement: row.announcement,
    phone: row.phone,
    email: row.email,
    address: row.address,
    mapUrl: row.map_url,
    facebookUrl: row.facebook_url,
    instagramUrl: row.instagram_url,
    youtubeUrl: row.youtube_url,
    whatsappUrl: row.whatsapp_url,
    socialLinks: row.social_links || [],
    dhakaDelivery: row.dhaka_delivery,
    outsideDelivery: row.outside_delivery,
    freeDeliveryMin: row.free_delivery_min,
    heroOverlayOpacity: row.hero_overlay_opacity,
    logoUrl: row.logo_url,
    logoWhiteUrl: row.logo_white_url,
    faviconUrl: row.favicon_url,
    navItems: row.nav_items || [],
    availableTags: row.available_tags || [],
    sizeChart: row.size_chart || [],
    emailSenderName: row.email_sender_name,
    emailSenderAddress: row.email_sender_address,
    emailReplyTo: row.email_reply_to,
    emailTemplates: row.email_templates || {},
    coupons: mappedCoupons,
  };
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost')
      ? false
      : { rejectUnauthorized: false },
});

// ======================== HEALTH CHECK ========================
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      ok: true,
      database: 'postgresql',
      mode: IS_PROD ? 'production' : 'development',
      emailOtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      smsConfigured: Boolean(process.env.BULKSMSBD_API_KEY && process.env.BULKSMSBD_SENDER_ID),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Database connection failed' });
  }
});

// ======================== OTP VERIFICATION ========================
app.post(
  '/api/auth/otp/send',
  rateLimit({ windowMs: 60_000, max: 5, message: 'Too many OTP requests. Please wait 1 minute.' }),
  async (req, res) => {
    try {
      const { identifier, channel = 'phone', purpose = 'register' } = req.body || {};
      if (!['phone', 'email'].includes(channel)) {
        return res.status(400).json({ error: 'Invalid OTP channel' });
      }
      if (!['register', 'login', 'reset_password'].includes(purpose)) {
        return res.status(400).json({ error: 'Invalid OTP purpose' });
      }
      const cleanIdentifier =
        channel === 'email' ? normalizeEmail(identifier) : normalizePhone(identifier);

      if (!cleanIdentifier) {
        return res.status(400).json({ error: 'Valid email or Bangladesh mobile number required' });
      }
      if (channel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanIdentifier)) {
        return res.status(400).json({ error: 'Valid email address required for OTP' });
      }
      if (channel === 'phone' && !/^01[3-9]\d{8}$/.test(cleanIdentifier)) {
        return res.status(400).json({ error: 'Valid Bangladesh mobile number (01XXXXXXXXX) required' });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const codeHash = hashOtp(code);
      const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

      await pool.query(
        `INSERT INTO otp_verifications (identifier, channel, purpose, code_hash, expires_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [cleanIdentifier, channel, purpose, codeHash, expiresAt.toISOString()]
      );

      let delivery = { sent: false, provider: 'none' };
      if (channel === 'email') {
        delivery = await sendEmailOtp(cleanIdentifier, code, purpose);
      } else {
        delivery = await sendSmsOtp(cleanIdentifier, code, purpose);
      }

      const response = {
        ok: true,
        identifier: cleanIdentifier,
        channel,
        purpose,
        delivered: delivery.sent,
        provider: delivery.provider,
        expiresInSeconds: OTP_TTL_MINUTES * 60,
      };
      if (!IS_PROD && !delivery.sent) {
        response.devOtp = code;
      }
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  '/api/auth/otp/verify',
  rateLimit({ windowMs: 60_000, max: 12, message: 'Too many OTP verification attempts.' }),
  async (req, res) => {
    try {
      const { identifier, channel = 'phone', purpose = 'register', code } = req.body || {};
      const cleanIdentifier =
        channel === 'email' ? normalizeEmail(identifier) : normalizePhone(identifier);
      if (!cleanIdentifier || !code) {
        return res.status(400).json({ error: 'Identifier and 6-digit OTP code required' });
      }

      const { rows } = await pool.query(
        `SELECT * FROM otp_verifications
         WHERE identifier = $1 AND purpose = $2 AND verified_at IS NULL
         ORDER BY created_at DESC LIMIT 1`,
        [cleanIdentifier, purpose]
      );
      if (!rows.length) {
        return res.status(404).json({ error: 'OTP not found. Please request a new code.' });
      }
      const otpRow = rows[0];
      if (new Date(otpRow.expires_at).getTime() < Date.now()) {
        return res.status(410).json({ error: 'OTP expired. Please request a new code.' });
      }
      if (otpRow.attempts >= 5) {
        return res.status(429).json({ error: 'Too many invalid attempts. Request a new OTP.' });
      }
      if (!safeEqualHex(otpRow.code_hash, hashOtp(code))) {
        await pool.query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [
          otpRow.id,
        ]);
        return res.status(400).json({ error: 'Invalid OTP code.' });
      }

      await pool.query('UPDATE otp_verifications SET verified_at = NOW() WHERE id = $1', [
        otpRow.id,
      ]);
      res.json({ ok: true, verificationId: otpRow.id, identifier: cleanIdentifier });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ======================== AUTH (JWT + bcrypt + Mandatory OTP) ========================
app.post(
  '/api/auth/register',
  rateLimit({ windowMs: 60_000, max: 10 }),
  async (req, res) => {
    try {
      const {
        name,
        email,
        phone,
        password,
        city = 'ঢাকা',
        address = '',
        otpCode,
        verificationId,
      } = req.body || {};

      const cleanEmail = normalizeEmail(email);
      const cleanPhone = normalizePhone(phone);

      if (!name || !cleanEmail || !cleanPhone || !password || String(password).length < 6) {
        return res.status(400).json({ error: 'All fields required (password min 6 chars)' });
      }

      // Enforce mandatory OTP verification (Free Email OTP OR Phone SMS OTP)
      let phoneVerified = false;
      let emailVerified = false;
      if (verificationId) {
        const { rows: vRows } = await pool.query(
          `SELECT * FROM otp_verifications
           WHERE id = $1 AND identifier IN ($2, $3) AND purpose = 'register' AND verified_at IS NOT NULL
           LIMIT 1`,
          [verificationId, cleanEmail, cleanPhone]
        );
        if (!vRows.length) return res.status(403).json({ error: 'Valid OTP verification required' });
        if (vRows[0].channel === 'email') emailVerified = true;
        else phoneVerified = true;
      } else if (otpCode) {
        const { rows: vRows } = await pool.query(
          `SELECT * FROM otp_verifications
           WHERE identifier IN ($1, $2) AND purpose = 'register' AND verified_at IS NULL
           ORDER BY created_at DESC LIMIT 1`,
          [cleanEmail, cleanPhone]
        );
        if (!vRows.length || new Date(vRows[0].expires_at).getTime() < Date.now()) {
          return res.status(400).json({ error: 'Valid OTP required to register' });
        }
        if (!safeEqualHex(vRows[0].code_hash, hashOtp(otpCode))) {
          await pool.query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [
            vRows[0].id,
          ]);
          return res.status(400).json({ error: 'Invalid OTP code' });
        }
        await pool.query('UPDATE otp_verifications SET verified_at = NOW() WHERE id = $1', [
          vRows[0].id,
        ]);
        if (vRows[0].channel === 'email') emailVerified = true;
        else phoneVerified = true;
      } else {
        return res.status(400).json({ error: 'OTP verification is mandatory for account creation' });
      }

      const hash = await bcrypt.hash(password, 12);
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, phone, password_hash, city, address, role, phone_verified, email_verified, auth_provider)
         VALUES ($1, $2, $3, $4, $5, $6, 'customer', $7, $8, 'password')
         RETURNING *`,
        [name.trim(), cleanEmail, cleanPhone, hash, city, address, phoneVerified, emailVerified]
      );
      const user = mapUserRow(rows[0]);
      res.status(201).json({ user, token: signToken(user) });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Email or phone number already exists' });
      }
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  '/api/auth/login',
  rateLimit({ windowMs: 60_000, max: 12, message: 'Too many login attempts. Please wait.' }),
  async (req, res) => {
    try {
      const { email, password } = req.body || {};
      const cleanEmail = normalizeEmail(email);
      const cleanPhone = normalizePhone(email);
      const { rows } = await pool.query(
        `SELECT * FROM users
         WHERE LOWER(email) = $1 OR (length($2) >= 9 AND regexp_replace(phone, '\\D', '', 'g') = $2)
         LIMIT 1`,
        [cleanEmail, cleanPhone]
      );
      if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
      const row = rows[0];
      if (row.active === false) {
        return res.status(403).json({ error: 'This account is blocked by admin.' });
      }
      const ok = await bcrypt.compare(password, row.password_hash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      const user = mapUserRow(row);
      res.json({ user, token: signToken(user) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  '/api/auth/google',
  rateLimit({ windowMs: 60_000, max: 15 }),
  async (req, res) => {
    try {
      const { credential, email, name, avatarUrl } = req.body || {};
      let gEmail = normalizeEmail(email);
      let gName = name?.trim() || '';
      let gAvatar = avatarUrl || null;

      // Verify Google ID token server-side when provided
      if (credential) {
        const verifyResp = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );
        if (!verifyResp.ok) {
          return res.status(401).json({ error: 'Invalid Google credential' });
        }
        const info = await verifyResp.json();
        if (
          process.env.GOOGLE_CLIENT_ID &&
          info.aud !== process.env.GOOGLE_CLIENT_ID
        ) {
          return res.status(401).json({ error: 'Google token audience mismatch' });
        }
        gEmail = normalizeEmail(info.email);
        gName = info.name || gName;
        gAvatar = info.picture || gAvatar;
      } else if (IS_PROD) {
        return res.status(400).json({ error: 'Verified Google ID token required in production' });
      }

      if (!gEmail) return res.status(400).json({ error: 'Google email required' });

      const { rows: existing } = await pool.query(
        `SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1`,
        [gEmail]
      );
      if (existing.length) {
        if (existing[0].active === false) {
          return res.status(403).json({ error: 'This account is blocked.' });
        }
        const user = mapUserRow(existing[0]);
        return res.json({ user, token: signToken(user), created: false });
      }

      const randomHash = await bcrypt.hash(crypto.randomUUID(), 12);
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, phone, password_hash, avatar_url, role, email_verified, auth_provider)
         VALUES ($1, $2, '', $3, $4, 'customer', TRUE, 'google')
         RETURNING *`,
        [gName || gEmail.split('@')[0], gEmail, randomHash, gAvatar]
      );
      const user = mapUserRow(rows[0]);
      res.status(201).json({ user, token: signToken(user), created: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.post(
  '/api/auth/reset-password',
  rateLimit({ windowMs: 60_000, max: 8 }),
  async (req, res) => {
    try {
      const { identifier, verificationId, newPassword } = req.body || {};
      if (!identifier || !verificationId || !newPassword || String(newPassword).length < 6) {
        return res
          .status(400)
          .json({ error: 'Identifier, verificationId & password (min 6 chars) required' });
      }
      const cleanEmail = normalizeEmail(identifier);
      const cleanPhone = normalizePhone(identifier);
      const { rows: vRows } = await pool.query(
        `SELECT * FROM otp_verifications
         WHERE id = $1 AND purpose = 'reset_password' AND verified_at IS NOT NULL
         LIMIT 1`,
        [verificationId]
      );
      if (!vRows.length) return res.status(403).json({ error: 'Valid OTP verification required' });

      const hash = await bcrypt.hash(newPassword, 12);
      const { rows } = await pool.query(
        `UPDATE users SET password_hash = $1, updated_at = NOW()
         WHERE LOWER(email) = $2 OR regexp_replace(phone, '\\D', '', 'g') = $3
         RETURNING *`,
        [hash, cleanEmail, cleanPhone]
      );
      if (!rows.length) return res.status(404).json({ error: 'User not found' });
      res.json({ ok: true, user: mapUserRow(rows[0]) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [req.auth.sub]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json({ user: mapUserRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== USERS / MULTI-ADMIN / DEVICES ========================
app.get('/api/users', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
    res.json(rows.map(mapUserRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', requireAuth, requireSuperAdmin, async (req, res) => {
  try {
    const u = req.body || {};
    if (!u.name || !u.email || !u.password || String(u.password).length < 6) {
      return res.status(400).json({ error: 'Name, email and password (min 6 chars) required' });
    }
    const role = ['customer', 'staff', 'admin'].includes(u.role) ? u.role : 'staff';
    const hash = await bcrypt.hash(u.password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, active, permissions)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) RETURNING *`,
      [
        u.name.trim(),
        normalizeEmail(u.email),
        normalizePhone(u.phone || ''),
        hash,
        role,
        u.active !== false,
        JSON.stringify(u.permissions || []),
      ]
    );
    res.status(201).json(mapUserRow(rows[0]));
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email or phone already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.auth.role === 'admin' || req.auth.role === 'staff';
    const isSelf = req.auth.sub === req.params.id;
    if (!isAdmin && !isSelf) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const u = req.body || {};
    // Only super-admin can change role, active status, or permissions
    const canManageRoles = req.auth.role === 'admin';
    const { rows } = await pool.query(
      `UPDATE users SET
        name = COALESCE($1, name),
        phone = COALESCE($2, phone),
        alt_phone = COALESCE($3, alt_phone),
        city = COALESCE($4, city),
        address = COALESCE($5, address),
        gender = COALESCE($6, gender),
        dob = COALESCE($7, dob),
        preferred_size = COALESCE($8, preferred_size),
        avatar_url = COALESCE($9, avatar_url),
        role = COALESCE($10, role),
        active = COALESCE($11, active),
        permissions = COALESCE($12::jsonb, permissions),
        devices = COALESCE($13::jsonb, devices),
        updated_at = NOW()
       WHERE id = $14 RETURNING *`,
      [
        u.name ?? null,
        u.phone ?? null,
        u.altPhone ?? null,
        u.city ?? null,
        u.address ?? null,
        u.gender ?? null,
        u.dob ?? null,
        u.preferredSize ?? null,
        u.avatarUrl ?? null,
        canManageRoles && u.role ? u.role : null,
        canManageRoles && typeof u.active === 'boolean' ? u.active : null,
        canManageRoles && u.permissions ? JSON.stringify(u.permissions) : null,
        u.devices ? JSON.stringify(u.devices) : null,
        req.params.id,
      ]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(mapUserRow(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== PRODUCTS ========================
app.get('/api/products', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows.map(mapProductRow));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', requireAuth, requireAdmin, async (req, res) => {
  try {
    const p = req.body;
    const { rows } = await pool.query(
      `INSERT INTO products (id, name, subtitle, category, price, compare_price, badge, fabric, fit, description, image, sizes, colors, stock, featured, hanging_rack)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15,$16)
       RETURNING *`,
      [
        p.id || `mx-p-${Date.now().toString().slice(-4)}`,
        p.name, p.subtitle || '', p.category, p.price, p.comparePrice || null,
        p.badge || null, p.fabric || '', p.fit || '', p.description || '',
        p.image, JSON.stringify(p.sizes || ['M', 'L']), JSON.stringify(p.colors || []),
        p.stock ?? 0, !!p.featured, p.hangingRack !== false,
      ]
    );
    res.status(201).json(mapProductRow(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const p = req.body;
    const { rows } = await pool.query(
      `UPDATE products SET name=$1, subtitle=$2, category=$3, price=$4, compare_price=$5,
       badge=$6, fabric=$7, fit=$8, description=$9, image=$10, sizes=$11::jsonb, colors=$12::jsonb,
       stock=$13, featured=$14, hanging_rack=$15, updated_at=NOW()
       WHERE id=$16 RETURNING *`,
      [
        p.name, p.subtitle || '', p.category, p.price, p.comparePrice || null,
        p.badge || null, p.fabric || '', p.fit || '', p.description || '',
        p.image, JSON.stringify(p.sizes || ['M', 'L']), JSON.stringify(p.colors || []),
        p.stock ?? 0, !!p.featured, p.hangingRack !== false, req.params.id,
      ]
    );
    res.json(mapProductRow(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== ORDERS ========================
app.get('/api/orders/track/:query', async (req, res) => {
  try {
    const q = String(req.params.query || '').trim();
    const normPhone = normalizePhone(q);
    const { rows: orders } = await pool.query(
      `SELECT id, customer_name, city, total, status, created_at
       FROM orders
       WHERE UPPER(id) = UPPER($1) OR (length($2) >= 9 AND regexp_replace(phone, '\\D', '', 'g') = $2)
       ORDER BY created_at DESC LIMIT 10`,
      [q, normPhone]
    );
    res.json(
      orders.map((o) => ({
        id: o.id,
        customerName: o.customer_name,
        city: o.city,
        total: o.total,
        status: o.status,
        createdAt: o.created_at,
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const { rows: orders } = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const { rows: items } = await pool.query('SELECT * FROM order_items');
    res.json(orders.map((o) => mapOrderRow(o, items.filter((it) => it.order_id === o.id))));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', rateLimit({ windowMs: 60_000, max: 15 }), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const o = req.body;
    const orderId = o.id || `MX-${crypto.randomInt(1000, 9999)}`;
    const { rows } = await client.query(
      `INSERT INTO orders (id, user_id, customer_name, email, phone, address, city, delivery_zone, payment_method, trx_id, subtotal, delivery_charge, discount, total, status, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending',$15)
       RETURNING *`,
      [
        orderId, o.userId || null, o.customerName, o.email || null, o.phone,
        o.address, o.city, o.deliveryZone, o.paymentMethod, o.trxId || null,
        o.subtotal, o.deliveryCharge, o.discount || 0, o.total, o.notes || null,
      ]
    );
    for (const it of o.items || []) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, image, price, size, color, qty)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [orderId, it.productId, it.name, it.image, it.price, it.size, it.color, it.qty]
      );
      await client.query(
        `UPDATE products SET stock = GREATEST(0, stock - $1), sold_count = sold_count + $1 WHERE id = $2`,
        [it.qty, it.productId]
      );
    }
    await client.query(
      `INSERT INTO admin_notifications (id, type, title, message, target_id)
       VALUES ($1, 'order', $2, $3, $4)`,
      [
        `ntf-${Date.now()}`,
        `নতুন অর্ডার #${orderId}`,
        `${o.customerName} — ৳${o.total} (${o.city})`,
        orderId,
      ]
    );
    await client.query('COMMIT');
    res.status(201).json({ ...mapOrderRow(rows[0]), items: o.items || [] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.patch('/api/orders/:id/status', requireAuth, requireAdmin, async (req, res) => {
  try {
    const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    const { rows } = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [req.body.status, req.params.id]
    );
    res.json(mapOrderRow(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id/email-sent', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `UPDATE orders SET confirmation_email_sent = TRUE, confirmation_email_sent_at = NOW()
       WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(mapOrderRow(rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/orders/:id', requireAuth, requireSuperAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM orders WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== SLIDES / POPUP / COUPONS ========================
app.get('/api/slides', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM hero_slides ORDER BY sort_order ASC');
    res.json(rows.map((r) => ({
      id: r.id,
      eyebrow: r.eyebrow,
      eyebrowEn: r.eyebrow_en,
      title: r.title,
      titleEn: r.title_en,
      highlight: r.highlight,
      highlightEn: r.highlight_en,
      image: r.image,
      ctaLabel: r.cta_label,
      ctaLabelEn: r.cta_label_en,
      ctaCategory: r.cta_category,
      active: r.active !== false,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/slides', requireAuth, requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const slides = Array.isArray(req.body) ? req.body : [];
    await client.query('BEGIN');
    await client.query('DELETE FROM hero_slides');
    for (let i = 0; i < slides.length; i += 1) {
      const s = slides[i];
      await client.query(
        `INSERT INTO hero_slides (id, eyebrow, eyebrow_en, title, title_en, highlight, highlight_en, image, cta_label, cta_label_en, cta_category, sort_order, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [
          s.id || `hs-${i + 1}`, s.eyebrow, s.eyebrowEn || '', s.title, s.titleEn || '',
          s.highlight || '', s.highlightEn || '', s.image, s.ctaLabel || 'কালেকশন দেখুন',
          s.ctaLabelEn || 'Explore Collection', s.ctaCategory || 'all', i + 1, s.active !== false,
        ]
      );
    }
    await client.query('COMMIT');
    res.json({ ok: true, count: slides.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.get('/api/popup', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM promo_popup WHERE id = 1');
    const r = rows[0];
    if (!r) return res.json(null);
    res.json({
      enabled: !!r.enabled,
      eyebrow: r.eyebrow,
      eyebrowEn: r.eyebrow_en,
      title: r.title,
      titleEn: r.title_en,
      description: r.description,
      descriptionEn: r.description_en,
      image: r.image,
      couponCode: r.coupon_code,
      ctaLabel: r.cta_label,
      ctaLabelEn: r.cta_label_en,
      targetCategory: r.target_category,
      delaySeconds: r.delay_seconds,
      showOncePerSession: !!r.show_once_per_session,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/popup', requireAuth, requireAdmin, async (req, res) => {
  try {
    const p = req.body || {};
    await pool.query(
      `INSERT INTO promo_popup (
        id, enabled, eyebrow, eyebrow_en, title, title_en, description, description_en,
        image, coupon_code, cta_label, cta_label_en, target_category, delay_seconds, show_once_per_session
      ) VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      ON CONFLICT (id) DO UPDATE SET
        enabled=EXCLUDED.enabled, eyebrow=EXCLUDED.eyebrow, eyebrow_en=EXCLUDED.eyebrow_en,
        title=EXCLUDED.title, title_en=EXCLUDED.title_en, description=EXCLUDED.description,
        description_en=EXCLUDED.description_en, image=EXCLUDED.image, coupon_code=EXCLUDED.coupon_code,
        cta_label=EXCLUDED.cta_label, cta_label_en=EXCLUDED.cta_label_en,
        target_category=EXCLUDED.target_category, delay_seconds=EXCLUDED.delay_seconds,
        show_once_per_session=EXCLUDED.show_once_per_session`,
      [
        !!p.enabled, p.eyebrow || '', p.eyebrowEn || '', p.title || '', p.titleEn || '',
        p.description || '', p.descriptionEn || '', p.image || '/images/prod-polo.jpg',
        p.couponCode || '', p.ctaLabel || 'এখনই শপিং করুন', p.ctaLabelEn || 'Shop Now',
        p.targetCategory || 'all', Number(p.delaySeconds ?? 4), p.showOncePerSession !== false,
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/coupons', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(rows.map((c) => ({
      code: c.code,
      percent: c.percent,
      minOrder: c.min_order,
      active: c.active !== false,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/coupons', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { code, percent, minOrder = 0, active = true } = req.body || {};
    const { rows } = await pool.query(
      `INSERT INTO coupons (code, percent, min_order, active)
       VALUES (UPPER($1), $2, $3, $4)
       ON CONFLICT (code) DO UPDATE SET percent = EXCLUDED.percent, min_order = EXCLUDED.min_order, active = EXCLUDED.active
       RETURNING *`,
      [code, Number(percent), Number(minOrder), active !== false]
    );
    res.status(201).json({
      code: rows[0].code,
      percent: rows[0].percent,
      minOrder: rows[0].min_order,
      active: rows[0].active !== false,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/coupons/:code', requireAuth, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM coupons WHERE UPPER(code) = UPPER($1)', [req.params.code]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== DROPS / GUIDES / STORIES / NOTIFICATIONS ========================
app.get('/api/drops', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM drops ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/drops', requireAuth, requireAdmin, async (req, res) => {
  try {
    const d = req.body || {};
    const { rows } = await pool.query(
      `INSERT INTO drops (id, day, month, title, tag, category, description, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         day=EXCLUDED.day, month=EXCLUDED.month, title=EXCLUDED.title, tag=EXCLUDED.tag,
         category=EXCLUDED.category, description=EXCLUDED.description, image=EXCLUDED.image
       RETURNING *`,
      [d.id || `dr-${Date.now()}`, d.day, d.month, d.title, d.tag || '', d.category || 'collection', d.description || '', d.image]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/drops/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM drops WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/guides', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM style_guides ORDER BY sort_order ASC');
    res.json(rows.map((g) => ({
      id: g.id,
      title: g.title,
      tag: g.tag,
      readTime: g.read_time,
      image: g.image,
      content: g.content,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/guides', requireAuth, requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const guides = Array.isArray(req.body) ? req.body : [];
    await client.query('BEGIN');
    await client.query('DELETE FROM style_guides');
    for (let i = 0; i < guides.length; i += 1) {
      const g = guides[i];
      await client.query(
        `INSERT INTO style_guides (id, title, tag, read_time, image, content, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [g.id || `sg-${i + 1}`, g.title, g.tag || '', g.readTime || '৩ মিনিট পড়া', g.image, g.content, i + 1]
      );
    }
    await client.query('COMMIT');
    res.json({ ok: true, count: guides.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.get('/api/stories', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM lookbook_stories ORDER BY sort_order ASC');
    res.json(rows.map((s) => ({
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      author: s.author,
      date: s.date_label,
      image: s.image,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/stories', requireAuth, requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    const stories = Array.isArray(req.body) ? req.body : [];
    await client.query('BEGIN');
    await client.query('DELETE FROM lookbook_stories');
    for (let i = 0; i < stories.length; i += 1) {
      const s = stories[i];
      await client.query(
        `INSERT INTO lookbook_stories (id, title, subtitle, author, date_label, image, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [s.id || `lb-${i + 1}`, s.title, s.subtitle || '', s.author || 'মেট্রিক্স এডিটোরিয়াল', s.date || '', s.image, i + 1]
      );
    }
    await client.query('COMMIT');
    res.json({ ok: true, count: stories.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.get('/api/notifications', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 50');
    res.json(rows.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      targetId: n.target_id || undefined,
      read: !!n.read,
      createdAt: n.created_at,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/notifications/:id/read', requireAuth, requireAdmin, async (req, res) => {
  try {
    await pool.query('UPDATE admin_notifications SET read = TRUE WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== STORE SETTINGS ========================
app.get('/api/settings', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM store_settings WHERE id = 1');
    const { rows: coupons } = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(mapSettingsRow(rows[0], coupons));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const s = req.body || {};
    const { rows } = await pool.query(
      `INSERT INTO store_settings (
        id, brand_name, tagline, announcement, phone, email, address, map_url,
        facebook_url, instagram_url, youtube_url, whatsapp_url, social_links,
        dhaka_delivery, outside_delivery, free_delivery_min, hero_overlay_opacity,
        logo_url, logo_white_url, favicon_url, nav_items, available_tags, size_chart,
        email_sender_name, email_sender_address, email_reply_to, email_templates, updated_at
      ) VALUES (
        1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15,$16,$17,$18,$19,$20::jsonb,$21::jsonb,$22::jsonb,$23,$24,$25,$26::jsonb,NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        brand_name = EXCLUDED.brand_name,
        tagline = EXCLUDED.tagline,
        announcement = EXCLUDED.announcement,
        phone = EXCLUDED.phone,
        email = EXCLUDED.email,
        address = EXCLUDED.address,
        map_url = EXCLUDED.map_url,
        facebook_url = EXCLUDED.facebook_url,
        instagram_url = EXCLUDED.instagram_url,
        youtube_url = EXCLUDED.youtube_url,
        whatsapp_url = EXCLUDED.whatsapp_url,
        social_links = EXCLUDED.social_links,
        dhaka_delivery = EXCLUDED.dhaka_delivery,
        outside_delivery = EXCLUDED.outside_delivery,
        free_delivery_min = EXCLUDED.free_delivery_min,
        hero_overlay_opacity = EXCLUDED.hero_overlay_opacity,
        logo_url = EXCLUDED.logo_url,
        logo_white_url = EXCLUDED.logo_white_url,
        favicon_url = EXCLUDED.favicon_url,
        nav_items = EXCLUDED.nav_items,
        available_tags = EXCLUDED.available_tags,
        size_chart = EXCLUDED.size_chart,
        email_sender_name = EXCLUDED.email_sender_name,
        email_sender_address = EXCLUDED.email_sender_address,
        email_reply_to = EXCLUDED.email_reply_to,
        email_templates = EXCLUDED.email_templates,
        updated_at = NOW()
      RETURNING *`,
      [
        s.brandName || 'মেট্রিক্স লাইফস্টাইল',
        s.tagline || '',
        s.announcement || '',
        s.phone || '01796759637 / 01687897681',
        s.email || 'metrixjerseys@gmail.com',
        s.address || 'রাজাবাড়ি চৌরাস্তা, কামারপাড়া, উত্তরা',
        s.mapUrl || 'https://maps.app.goo.gl/YTs7kVkEty1bNJjo8',
        s.facebookUrl || 'https://www.facebook.com/metrixlifestyle',
        s.instagramUrl || '',
        s.youtubeUrl || '',
        s.whatsappUrl || '',
        JSON.stringify(s.socialLinks || []),
        Number(s.dhakaDelivery ?? 70),
        Number(s.outsideDelivery ?? 130),
        Number(s.freeDeliveryMin ?? 3000),
        Number(s.heroOverlayOpacity ?? 25),
        s.logoUrl || '/images/metrix-logo.png',
        s.logoWhiteUrl || '/images/metrix-logo-white.png',
        s.faviconUrl || '/images/favicon.png',
        JSON.stringify(s.navItems || []),
        JSON.stringify(s.availableTags || []),
        JSON.stringify(s.sizeChart || []),
        s.emailSenderName || 'Metrix Lifestyle',
        s.emailSenderAddress || 'metrixjerseys@gmail.com',
        s.emailReplyTo || 'metrixjerseys@gmail.com',
        JSON.stringify(s.emailTemplates || {}),
      ]
    );
    const { rows: coupons } = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(mapSettingsRow(rows[0], coupons));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Metrix Lifestyle API running on http://localhost:${PORT} (${IS_PROD ? 'production' : 'development'})`);
});

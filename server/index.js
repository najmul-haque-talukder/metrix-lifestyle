import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_only_replace_in_production';

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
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

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '5mb' }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

// Health Check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'postgresql', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ======================== AUTH (JWT + bcrypt) ========================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, city = 'ঢাকা', address = '' } = req.body;
    if (!name || !email || !phone || !password || String(password).length < 6) {
      return res.status(400).json({ error: 'All fields required (password min 6 chars)' });
    }
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, city, address, role)
       VALUES ($1, $2, $3, $4, $5, $6, 'customer')
       RETURNING id, name, email, phone, city, address, role, created_at`,
      [name.trim(), email.trim().toLowerCase(), phone.trim(), hash, city, address]
    );
    const user = rows[0];
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query(
      `SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR phone = $1 LIMIT 1`,
      [email]
    );
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const { password_hash, ...safeUser } = user;
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, phone, city, address, role, created_at FROM users WHERE id = $1 LIMIT 1`,
      [req.auth.sub]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json({ user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== PRODUCTS ========================
app.get('/api/products', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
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
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const p = req.body;
    const { rows } = await pool.query(
      `UPDATE products SET name=$1, subtitle=$2, category=$3, price=$4, compare_price=$5,
       badge=$6, fabric=$7, fit=$8, description=$9, image=$10, sizes=$11::jsonb,
       stock=$12, featured=$13, hanging_rack=$14, updated_at=NOW()
       WHERE id=$15 RETURNING *`,
      [
        p.name, p.subtitle || '', p.category, p.price, p.comparePrice || null,
        p.badge || null, p.fabric || '', p.fit || '', p.description || '',
        p.image, JSON.stringify(p.sizes || ['M', 'L']),
        p.stock ?? 0, !!p.featured, p.hangingRack !== false, req.params.id,
      ]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== ORDERS ========================
app.get('/api/orders', async (_req, res) => {
  try {
    const { rows: orders } = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const { rows: items } = await pool.query('SELECT * FROM order_items');
    const mapped = orders.map((o) => ({
      ...o,
      items: items.filter((it) => it.order_id === o.id),
    }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const o = req.body;
    const orderId = o.id || `MX-${Math.floor(1000 + Math.random() * 9000)}`;
    const { rows } = await client.query(
      `INSERT INTO orders (id, user_id, customer_name, email, phone, address, city, delivery_zone, payment_method, trx_id, subtotal, delivery_charge, discount, total, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending')
       RETURNING *`,
      [
        orderId, o.userId || null, o.customerName, o.email || null, o.phone,
        o.address, o.city, o.deliveryZone, o.paymentMethod, o.trxId || null,
        o.subtotal, o.deliveryCharge, o.discount || 0, o.total,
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
    await client.query('COMMIT');
    res.status(201).json({ ...rows[0], items: o.items || [] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [req.body.status, req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== SLIDES / POPUP / SETTINGS ========================
app.get('/api/slides', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM hero_slides ORDER BY sort_order ASC');
  res.json(rows);
});

app.get('/api/popup', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM promo_popup WHERE id = 1');
  res.json(rows[0] || null);
});

app.get('/api/settings', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM store_settings WHERE id = 1');
  const { rows: coupons } = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
  res.json({ ...(rows[0] || {}), coupons });
});

app.listen(PORT, () => {
  console.log(`Metrix Lifestyle PostgreSQL API running on http://localhost:${PORT}`);
});

import dotenv from 'dotenv';
import pg from 'pg';
import bcrypt from 'bcryptjs';

dotenv.config();

const { Pool } = pg;
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = (process.env.ADMIN_NAME || 'Metrix Lifestyle Admin').trim();
const phone = (process.env.ADMIN_PHONE || '01796759637').replace(/\D/g, '');

if (!process.env.DATABASE_URL || !email || password.length < 10) {
  console.error('Usage: set DATABASE_URL, ADMIN_EMAIL, and ADMIN_PASSWORD (min 10 chars) in server/.env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
});

try {
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role, active, email_verified, phone_verified, permissions)
     VALUES ($1, $2, $3, $4, 'admin', TRUE, TRUE, TRUE, '["products","orders","customers","emails","content","settings"]'::jsonb)
     ON CONFLICT ((LOWER(email))) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       role = 'admin',
       active = TRUE,
       updated_at = NOW()
     RETURNING id, name, email, role`,
    [name, email, phone, hash]
  );
  console.log('✓ Admin account ready:', rows[0]);
} finally {
  await pool.end();
}

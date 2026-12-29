import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Ephemeral fallback signing key when SESSION_SECRET is not provided via environment.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, 'alquresh.sqlite');

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Initialize relational schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'customer', 'shopkeeper')),
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'blocked')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS shops (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL UNIQUE,
    shop_name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'suspended')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT UNIQUE NOT NULL,
    expires_at INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_resets_user ON password_resets(user_id);
`);

// ---- Security & Crypto Helpers ----

type UserRole = 'admin' | 'customer' | 'shopkeeper';

interface DbUserRow {
  id: string;
  full_name: string;
  username: string;
  email: string;
  phone: string;
  password_hash: string;
  role: UserRole;
  status: 'active' | 'blocked';
  created_at: string;
  updated_at: string;
}

interface DbShopRow {
  id: string;
  owner_user_id: string;
  shop_name: string;
  owner_name: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  status: 'pending' | 'approved' | 'suspended';
  created_at: string;
  updated_at: string;
}

interface SafeUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'blocked';
  createdAt: string;
}

interface SafeShop {
  id: string;
  ownerUserId: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  status: 'pending' | 'approved' | 'suspended';
  createdAt: string;
}

interface AuthedRequest extends Request {
  authUser?: DbUserRow;
  authTokenHash?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+0-9()\s-]{7,22}$/;

function hashPassword(plain: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(plain, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve) => {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return resolve(false);
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) return resolve(false);
    let storedBuf: Buffer;
    try {
      storedBuf = Buffer.from(keyHex, 'hex');
    } catch {
      return resolve(false);
    }
    crypto.scrypt(plain, salt, storedBuf.length, (err, derivedKey) => {
      if (err) return resolve(false);
      if (derivedKey.length !== storedBuf.length) return resolve(false);
      resolve(crypto.timingSafeEqual(derivedKey, storedBuf));
    });
  });
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function signToken(rawId: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(rawId).digest('hex');
  return `${rawId}.${sig}`;
}

function verifySignedToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [rawId, sig] = parts;
  if (!rawId || !sig || rawId.length < 24 || sig.length !== 64) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(rawId).digest('hex');
  if (!timingSafeTextEqual(sig, expected)) return null;
  return token;
}

function toSafeUser(row: DbUserRow): SafeUser {
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  };
}

function toSafeShop(row: DbShopRow): SafeShop {
  return {
    id: row.id,
    ownerUserId: row.owner_user_id,
    shopName: row.shop_name,
    ownerName: row.owner_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    category: row.category,
    status: row.status,
    createdAt: row.created_at,
  };
}

function createUniqueUsername(base: string): string {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 24) || 'member';
  const checkStmt = db.prepare('SELECT 1 FROM users WHERE username = ?');
  if (!checkStmt.get(cleaned)) return cleaned;
  for (let i = 0; i < 10; i++) {
    const candidate = `${cleaned.slice(0, 18)}${crypto.randomInt(100, 9999)}`;
    if (!checkStmt.get(candidate)) return candidate;
  }
  return `${cleaned.slice(0, 14)}${Date.now().toString().slice(-6)}`;
}

function createSession(userId: string, role: UserRole, rememberMe = false): { token: string; expiresAt: number } {
  const now = Date.now();
  const ttlMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = now + ttlMs;
  const rawId = crypto.randomBytes(24).toString('hex');
  const token = signToken(rawId);
  const tokenHash = sha256Hex(token);

  // Clean up expired sessions periodically on creation
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare(
    'INSERT INTO sessions (id, user_id, token_hash, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(`ses_${crypto.randomUUID()}`, userId, tokenHash, role, expiresAt, now);

  return { token, expiresAt };
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

// Simple in-memory rate limiter for auth endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function authRateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').toString();
    const key = `${ip}:${req.path}`;
    const now = Date.now();
    const existing = rateBuckets.get(key);

    if (!existing || now > existing.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many attempts. Please try again in a few minutes.' });
    }

    existing.count += 1;
    return next();
  };
}

// Auth middleware
function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const rawToken = extractBearerToken(req);
  if (!rawToken) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const verified = verifySignedToken(rawToken);
  if (!verified) {
    return res.status(401).json({ error: 'Invalid session token.' });
  }

  const tokenHash = sha256Hex(verified);
  const session = db
    .prepare('SELECT user_id, role, expires_at FROM sessions WHERE token_hash = ?')
    .get(tokenHash) as { user_id: string; role: UserRole; expires_at: number } | undefined;

  if (!session || session.expires_at < Date.now()) {
    if (session) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id) as DbUserRow | undefined;
  if (!user || user.status !== 'active') {
    return res.status(403).json({ error: 'Account is disabled or unavailable.' });
  }

  req.authUser = user;
  req.authTokenHash = tokenHash;
  return next();
}

function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser || !allowedRoles.includes(req.authUser.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    return next();
  };
}

function hasEnvAdmin(): boolean {
  const envEmail = (process.env.ADMIN_EMAIL || '').trim();
  const envPassword = process.env.ADMIN_PASSWORD || '';
  return envEmail.length > 0 && envPassword.length > 0;
}

function getDbAdmin(): DbUserRow | undefined {
  return db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get() as DbUserRow | undefined;
}

// ---- Express App ----

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

// ---- Auth Status Endpoints ----

app.get('/api/auth/admin-status', (_req: Request, res: Response) => {
  const configuredViaEnv = hasEnvAdmin();
  const existingAdmin = getDbAdmin();
  return res.json({
    configured: configuredViaEnv || Boolean(existingAdmin),
    setupRequired: !configuredViaEnv && !existingAdmin,
  });
});

app.get('/api/auth/google/status', (_req: Request, res: Response) => {
  const configured = Boolean(
    (process.env.GOOGLE_CLIENT_ID || '').trim() && (process.env.GOOGLE_CLIENT_SECRET || '').trim()
  );
  return res.json({ configured });
});

// ---- Admin Authentication (Strictly Email + Password, Admin Role Verified) ----

app.post('/api/auth/admin/login', authRateLimit(20, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid admin email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Please enter your admin password.' });
    }

    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD || '';

    // 1. Environment-configured admin credentials always take precedence.
    if (envEmail && envPassword) {
      const emailOk = timingSafeTextEqual(email, envEmail);
      const passOk = timingSafeTextEqual(password, envPassword);
      if (!emailOk || !passOk) {
        return res.status(401).json({ error: 'Invalid administrator email or password.' });
      }

      const now = new Date().toISOString();
      let adminRow = db.prepare('SELECT * FROM users WHERE email = ?').get(envEmail) as DbUserRow | undefined;
      const passwordHash = await hashPassword(envPassword);

      if (!adminRow) {
        const id = `usr_admin_${crypto.randomUUID()}`;
        db.prepare(
          'INSERT INTO users (id, full_name, username, email, phone, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(id, 'Mall Administrator', createUniqueUsername(envEmail.split('@')[0]), envEmail, '', passwordHash, 'admin', 'active', now, now);
        adminRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as DbUserRow;
      } else if (adminRow.role !== 'admin') {
        db.prepare("UPDATE users SET role = 'admin', status = 'active', password_hash = ?, updated_at = ? WHERE id = ?")
          .run(passwordHash, now, adminRow.id);
        adminRow = db.prepare('SELECT * FROM users WHERE id = ?').get(adminRow.id) as unknown as DbUserRow;
      }

      const session = createSession(adminRow.id, 'admin', false);
      return res.json({
        token: session.token,
        expiresAt: session.expiresAt,
        user: toSafeUser(adminRow),
        setupCompleted: false,
      });
    }

    // 2. First-run one-time admin bootstrap when env credentials are unset and no admin exists yet.
    const existingAdmin = getDbAdmin();
    if (!existingAdmin) {
      if (password.length < 8) {
        return res.status(400).json({ error: 'For first-time setup, please choose a password of at least 8 characters.' });
      }
      const duplicate = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (duplicate) {
        return res.status(409).json({ error: 'That email is already registered as a non-admin account. Please use a dedicated admin email.' });
      }

      const id = `usr_admin_${crypto.randomUUID()}`;
      const now = new Date().toISOString();
      const passwordHash = await hashPassword(password);
      db.prepare(
        'INSERT INTO users (id, full_name, username, email, phone, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, 'Mall Administrator', createUniqueUsername(email.split('@')[0]), email, '', passwordHash, 'admin', 'active', now, now);

      const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as DbUserRow;
      const session = createSession(created.id, 'admin', false);
      return res.status(201).json({
        token: session.token,
        expiresAt: session.expiresAt,
        user: toSafeUser(created),
        setupCompleted: true,
      });
    }

    // 3. Standard database-backed admin authentication.
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as DbUserRow | undefined;
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid administrator credentials or unauthorized account.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'This administrator account is disabled.' });
    }

    const passwordValid = await verifyPassword(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid administrator email or password.' });
    }

    const session = createSession(user.id, 'admin', false);
    return res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: toSafeUser(user),
      setupCompleted: false,
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Unable to complete administrator login.' });
  }
});

// ---- Customer Registration (Strictly Customer Role Only) ----

app.post('/api/auth/register', authRateLimit(20, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
    const agreeTerms = req.body?.agreeTerms === true;

    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Please enter your full name (2-80 characters).' });
    }
    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!PHONE_REGEX.test(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    if (!agreeTerms) {
      return res.status(400).json({ error: 'You must agree to the Terms & Conditions.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }

    const now = new Date().toISOString();
    const id = `usr_${crypto.randomUUID()}`;
    const username = createUniqueUsername(email.split('@')[0]);
    const passwordHash = await hashPassword(password);

    // Strictly enforce 'customer' role regardless of any client payload field.
    db.prepare(
      'INSERT INTO users (id, full_name, username, email, phone, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, fullName, username, email, phone, passwordHash, 'customer', 'active', now, now);

    const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as DbUserRow;
    const session = createSession(created.id, 'customer', false);

    return res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: toSafeUser(created),
      message: 'Account created successfully! Welcome to AL-QURESH MALL.',
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// ---- Customer Login (Email OR Username) ----

app.post('/api/auth/login', authRateLimit(25, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const identifier = typeof req.body?.identifier === 'string'
      ? req.body.identifier.trim().toLowerCase()
      : typeof req.body?.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = req.body?.rememberMe === true;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Please enter your email or username and password.' });
    }

    const user = db
      .prepare('SELECT * FROM users WHERE email = ? OR username = ?')
      .get(identifier, identifier) as DbUserRow | undefined;

    if (!user) {
      return res.status(401).json({ error: 'Invalid email/username or password.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Administrators must sign in through the dedicated Admin Login page.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email/username or password.' });
    }

    let shop: SafeShop | null = null;
    if (user.role === 'shopkeeper') {
      const shopRow = db.prepare('SELECT * FROM shops WHERE owner_user_id = ?').get(user.id) as DbShopRow | undefined;
      if (shopRow) shop = toSafeShop(shopRow);
    }

    const session = createSession(user.id, user.role, rememberMe);
    return res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: toSafeUser(user),
      shop,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// ---- Shopkeeper Registration & Login ----

app.post('/api/auth/shop/register', authRateLimit(15, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const shopName = typeof req.body?.shopName === 'string' ? req.body.shopName.trim() : '';
    const ownerName = typeof req.body?.ownerName === 'string' ? req.body.ownerName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';
    const agreeTerms = req.body?.agreeTerms === true;

    if (shopName.length < 2 || shopName.length > 80) {
      return res.status(400).json({ error: 'Please enter a valid shop name.' });
    }
    if (ownerName.length < 2 || ownerName.length > 80) {
      return res.status(400).json({ error: 'Please enter the owner name.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid shop email address.' });
    }
    if (!PHONE_REGEX.test(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (address.length < 4 || address.length > 200) {
      return res.status(400).json({ error: 'Please enter a valid shop address.' });
    }
    if (!category) {
      return res.status(400).json({ error: 'Please select a shop category.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    if (!agreeTerms) {
      return res.status(400).json({ error: 'You must agree to the Terms & Conditions.' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    const existingShop = db.prepare('SELECT id FROM shops WHERE email = ?').get(email);
    if (existingUser || existingShop) {
      return res.status(409).json({ error: 'A shop or user account with this email already exists.' });
    }

    const now = new Date().toISOString();
    const userId = `usr_shop_${crypto.randomUUID()}`;
    const shopId = `shop_${crypto.randomUUID()}`;
    const username = createUniqueUsername(shopName);
    const passwordHash = await hashPassword(password);

    db.prepare(
      'INSERT INTO users (id, full_name, username, email, phone, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, ownerName, username, email, phone, passwordHash, 'shopkeeper', 'active', now, now);

    db.prepare(
      'INSERT INTO shops (id, owner_user_id, shop_name, owner_name, email, phone, address, category, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(shopId, userId, shopName, ownerName, email, phone, address, category, 'pending', now, now);

    const createdUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as unknown as DbUserRow;
    const createdShop = db.prepare('SELECT * FROM shops WHERE id = ?').get(shopId) as unknown as DbShopRow;
    const session = createSession(createdUser.id, 'shopkeeper', false);

    return res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: toSafeUser(createdUser),
      shop: toSafeShop(createdShop),
      message: 'Shop registered successfully! Your application is pending admin approval.',
    });
  } catch (err) {
    console.error('Shop register error:', err);
    return res.status(500).json({ error: 'Unable to register shop right now.' });
  }
});

app.post('/api/auth/shop/login', authRateLimit(20, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ error: 'Please enter a valid shop email and password.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as DbUserRow | undefined;
    if (!user || user.role !== 'shopkeeper') {
      return res.status(401).json({ error: 'Invalid shopkeeper email or password.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'This shopkeeper account has been disabled.' });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid shopkeeper email or password.' });
    }

    const shopRow = db.prepare('SELECT * FROM shops WHERE owner_user_id = ?').get(user.id) as DbShopRow | undefined;
    const session = createSession(user.id, 'shopkeeper', false);

    return res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      user: toSafeUser(user),
      shop: shopRow ? toSafeShop(shopRow) : null,
    });
  } catch (err) {
    console.error('Shop login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

// ---- Forgot Password & Reset Token Flow ----

app.post('/api/auth/forgot-password', authRateLimit(10, 15 * 60 * 1000), (req: Request, res: Response) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid registered email address.' });
    }

    const user = db.prepare('SELECT id, email, role FROM users WHERE email = ?').get(email) as
      | { id: string; email: string; role: UserRole }
      | undefined;

    if (user && user.role !== 'admin') {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = sha256Hex(rawToken);
      const now = Date.now();
      const expiresAt = now + 15 * 60 * 1000;

      // Invalidate any previous unused reset tokens for this user.
      db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(user.id);
      db.prepare(
        'INSERT INTO password_resets (id, user_id, token_hash, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
      ).run(`rst_${crypto.randomUUID()}`, user.id, tokenHash, expiresAt, now);

      if (!IS_PRODUCTION && !process.env.SMTP_HOST) {
        console.log(`[AL-QURESH MALL] Password reset token for ${user.email} (expires in 15m): ${rawToken}`);
      }
    }

    // Always return the same non-enumerating message to protect account privacy.
    return res.json({
      message: process.env.SMTP_HOST
        ? 'If an account matches that email, a password reset link has been sent (valid for 15 minutes).'
        : 'If an account matches that email, a 15-minute reset token has been generated. Configure SMTP_HOST to deliver emails automatically.',
      smtpConfigured: Boolean(process.env.SMTP_HOST),
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Unable to process password reset request.' });
  }
});

app.post('/api/auth/reset-password', authRateLimit(15, 15 * 60 * 1000), async (req: Request, res: Response) => {
  try {
    const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

    if (!token || token.length < 32) {
      return res.status(400).json({ error: 'Invalid or missing password reset token.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const tokenHash = sha256Hex(token);
    const resetRow = db
      .prepare('SELECT id, user_id, expires_at, used FROM password_resets WHERE token_hash = ?')
      .get(tokenHash) as { id: string; user_id: string; expires_at: number; used: number } | undefined;

    if (!resetRow || resetRow.used === 1 || resetRow.expires_at < Date.now()) {
      return res.status(400).json({ error: 'This reset token is invalid or has expired.' });
    }

    const newHash = await hashPassword(password);
    const nowIso = new Date().toISOString();

    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, nowIso, resetRow.user_id);
    db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetRow.id);
    // Revoke all existing sessions for security after password change.
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(resetRow.user_id);

    return res.json({ message: 'Your password has been updated. Please sign in with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Unable to reset password right now.' });
  }
});

// ---- Session Inspection & Logout ----

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.authUser!;
  let shop: SafeShop | null = null;
  if (user.role === 'shopkeeper') {
    const shopRow = db.prepare('SELECT * FROM shops WHERE owner_user_id = ?').get(user.id) as DbShopRow | undefined;
    if (shopRow) shop = toSafeShop(shopRow);
  }
  return res.json({ user: toSafeUser(user), shop });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
  if (req.authTokenHash) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.authTokenHash);
  }
  return res.json({ message: 'Logged out successfully.' });
});

// ---- Protected Customer Endpoints ----

app.put('/api/customer/profile', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.authUser!;
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : user.full_name;
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : user.phone;

  if (fullName.length < 2 || fullName.length > 80) {
    return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?').run(fullName, phone, now, user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as DbUserRow;
  return res.json({ user: toSafeUser(updated), message: 'Profile updated successfully.' });
});

// ---- Protected Shopkeeper Endpoint ----

app.get('/api/shop/me', requireAuth, requireRole('shopkeeper', 'admin'), (req: AuthedRequest, res: Response) => {
  const user = req.authUser!;
  const shopRow = db.prepare('SELECT * FROM shops WHERE owner_user_id = ?').get(user.id) as DbShopRow | undefined;
  return res.json({ shop: shopRow ? toSafeShop(shopRow) : null });
});

// ---- Protected Admin Endpoints (Strictly Admin Role) ----

app.get('/api/admin/overview', requireAuth, requireRole('admin'), (_req: AuthedRequest, res: Response) => {
  const totalCustomers = (
    db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'").get() as { cnt: number }
  ).cnt;
  const totalShops = (db.prepare('SELECT COUNT(*) as cnt FROM shops').get() as { cnt: number }).cnt;
  const pendingShops = (
    db.prepare("SELECT COUNT(*) as cnt FROM shops WHERE status = 'pending'").get() as { cnt: number }
  ).cnt;
  const approvedShops = (
    db.prepare("SELECT COUNT(*) as cnt FROM shops WHERE status = 'approved'").get() as { cnt: number }
  ).cnt;

  return res.json({ totalCustomers, totalShops, pendingShops, approvedShops });
});

app.get('/api/admin/users', requireAuth, requireRole('admin'), (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare("SELECT * FROM users WHERE role != 'admin' ORDER BY created_at DESC LIMIT 200")
    .all() as unknown as DbUserRow[];
  return res.json({ users: rows.map(toSafeUser) });
});

app.patch('/api/admin/users/:id/status', requireAuth, requireRole('admin'), (req: AuthedRequest, res: Response) => {
  const userId = String(req.params.id || '');
  const status = req.body?.status;
  if (status !== 'active' && status !== 'blocked') {
    return res.status(400).json({ error: 'Invalid status. Must be active or blocked.' });
  }

  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as DbUserRow | undefined;
  if (!target || target.role === 'admin') {
    return res.status(404).json({ error: 'User not found.' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?').run(status, now, userId);
  if (status === 'blocked') {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
  }
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as unknown as DbUserRow;
  return res.json({ user: toSafeUser(updated) });
});

app.get('/api/admin/shops', requireAuth, requireRole('admin'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM shops ORDER BY created_at DESC LIMIT 200').all() as unknown as DbShopRow[];
  return res.json({ shops: rows.map(toSafeShop) });
});

app.patch('/api/admin/shops/:id/status', requireAuth, requireRole('admin'), (req: AuthedRequest, res: Response) => {
  const shopId = String(req.params.id || '');
  const status = req.body?.status;
  if (status !== 'pending' && status !== 'approved' && status !== 'suspended') {
    return res.status(400).json({ error: 'Invalid shop status.' });
  }

  const target = db.prepare('SELECT * FROM shops WHERE id = ?').get(shopId) as DbShopRow | undefined;
  if (!target) {
    return res.status(404).json({ error: 'Shop not found.' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE shops SET status = ?, updated_at = ? WHERE id = ?').run(status, now, shopId);
  const updated = db.prepare('SELECT * FROM shops WHERE id = ?').get(shopId) as unknown as DbShopRow;
  return res.json({ shop: toSafeShop(updated) });
});

// Unknown API routes return clean JSON 404
app.all('/api/*', (_req: Request, res: Response) => {
  return res.status(404).json({ error: 'API endpoint not found.' });
});

// ---- Vite Middleware (Dev) or Static Dist (Prod) ----

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AL-QURESH MALL server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AL-QURESH MALL server:', err);
  process.exit(1);
});

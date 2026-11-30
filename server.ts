import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  IMG,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from './server/seedData.ts';
import type {
  ContactEnquiry,
  Coupon,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReview,
  StoreSettings,
  UserProfile,
} from './src/types.ts';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface DatabaseSchema {
  settings: StoreSettings;
  products: Product[];
  reviews: ProductReview[];
  coupons: Coupon[];
  users: StoredUser[];
  orders: Order[];
  newsletter: { email: string; subscribedAt: string }[];
  enquiries: ContactEnquiry[];
  adminPasswordHash: string | null;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const VALID_PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'CARD', 'NETBANKING', 'COD'];
const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function ensureDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      settings: INITIAL_SETTINGS,
      products: INITIAL_PRODUCTS,
      reviews: INITIAL_REVIEWS,
      coupons: INITIAL_COUPONS,
      users: [],
      orders: [],
      newsletter: [],
      enquiries: [],
      adminPasswordHash: null,
    };
    saveDatabase(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      settings: parsed.settings ?? INITIAL_SETTINGS,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : INITIAL_REVIEWS,
      coupons: Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? parsed.coupons : INITIAL_COUPONS,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    };
  } catch {
    const fallback: DatabaseSchema = {
      settings: INITIAL_SETTINGS,
      products: INITIAL_PRODUCTS,
      reviews: INITIAL_REVIEWS,
      coupons: INITIAL_COUPONS,
      users: [],
      orders: [],
      newsletter: [],
      enquiries: [],
      adminPasswordHash: null,
    };
    saveDatabase(fallback);
    return fallback;
  }
}

function saveDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  sub: string;
  role: 'customer' | 'admin';
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!timingSafeStringMatch(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed.sub || !parsed.role || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function sanitizeStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function sanitizeUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    city: user.city,
    state: user.state,
    pincode: user.pincode,
    wishlist: user.wishlist,
    createdAt: user.createdAt,
  };
}

function calculateDiscount(subtotal: number, coupon: Coupon | undefined): number {
  if (!coupon || !coupon.active || subtotal < coupon.minOrder) return 0;
  if (coupon.type === 'percent') {
    return Math.min(subtotal, Math.round((subtotal * coupon.value) / 100));
  }
  return Math.min(subtotal, coupon.value);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

interface AuthRequest extends Request {
  authPayload?: TokenPayload;
}

function requireCustomerAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'customer') {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  req.authPayload = payload;
  next();
}

function requireAdminAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required.' });
    return;
  }
  req.authPayload = payload;
  next();
}

async function startServer() {
  let db = ensureDatabase();
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Store Settings
  app.get('/api/store', (_req, res) => {
    db = ensureDatabase();
    res.json({
      settings: db.settings,
      coupons: db.coupons.filter((c) => c.active),
      featuredReviews: db.reviews.slice(0, 6),
    });
  });

  // Products catalog with filtering & sorting
  app.get('/api/products', (req, res) => {
    db = ensureDatabase();
    const gender = sanitizeStr(req.query.gender, 20).toLowerCase();
    const category = sanitizeStr(req.query.category, 60);
    const style = sanitizeStr(req.query.style, 40);
    const color = sanitizeStr(req.query.color, 60).toLowerCase();
    const q = sanitizeStr(req.query.q, 100).toLowerCase();
    const tag = sanitizeStr(req.query.tag, 30).toLowerCase();
    const sort = sanitizeStr(req.query.sort, 30) || 'popularity';
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || 100000);

    let list = db.products.filter((p) => {
      if (gender && gender !== 'all') {
        if (gender === 'women' && p.gender !== 'women' && p.gender !== 'unisex') return false;
        if (gender === 'men' && p.gender !== 'men' && p.gender !== 'unisex') return false;
      }
      if (category && category !== 'All' && p.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (style && style !== 'All' && p.style.toLowerCase() !== style.toLowerCase()) {
        return false;
      }
      if (color && color !== 'all') {
        const hasColor = p.colors.some((c) => c.toLowerCase().includes(color));
        if (!hasColor) return false;
      }
      if (tag === 'new' && !p.isNewArrival) return false;
      if (tag === 'bestseller' && !p.isBestSeller) return false;
      if (tag === 'offers' && !p.isOffer) return false;
      if (tag === 'featured' && !p.isFeatured) return false;

      if (!Number.isNaN(minPrice) && p.discountPrice < minPrice) return false;
      if (!Number.isNaN(maxPrice) && maxPrice > 0 && p.discountPrice > maxPrice) return false;

      if (q) {
        const hay = `${p.name} ${p.category} ${p.style} ${p.material} ${p.description} ${p.colors.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') {
      list = [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    } else if (sort === 'price_desc') {
      list = [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    } else if (sort === 'newest') {
      list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (sort === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else {
      list = [...list].sort((a, b) => b.popularity - a.popularity);
    }

    res.json({ products: list });
  });

  // Single product + reviews + related
  app.get('/api/products/:id', (req, res) => {
    db = ensureDatabase();
    const id = sanitizeStr(req.params.id, 100);
    const product = db.products.find((p) => p.id === id || p.slug === id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const reviews = db.reviews.filter((r) => r.productId === product.id);
    const related = db.products
      .filter((p) => p.id !== product.id && (p.gender === product.gender || p.style === product.style))
      .slice(0, 3);
    res.json({ product, reviews, related });
  });

  // Submit review
  app.post('/api/products/:id/reviews', (req, res) => {
    db = ensureDatabase();
    const id = sanitizeStr(req.params.id, 100);
    const productIdx = db.products.findIndex((p) => p.id === id);
    if (productIdx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const authorName = sanitizeStr(req.body?.authorName, 80);
    const city = sanitizeStr(req.body?.city, 60) || 'India';
    const title = sanitizeStr(req.body?.title, 120);
    const comment = sanitizeStr(req.body?.comment, 600);
    const rating = Number(req.body?.rating);

    if (!authorName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please provide your name, a 1-5 star rating, and a review comment.' });
      return;
    }

    const review: ProductReview = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      productId: id,
      authorName,
      city,
      rating,
      title: title || 'Verified Customer Review',
      comment,
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
    };

    db.reviews.unshift(review);
    const productReviews = db.reviews.filter((r) => r.productId === id);
    const avg =
      productReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, productReviews.length);
    db.products[productIdx] = {
      ...db.products[productIdx],
      rating: Number(avg.toFixed(1)),
      reviewCount: productReviews.length,
    };
    saveDatabase(db);
    res.status(201).json({ review, product: db.products[productIdx] });
  });

  // Validate coupon
  app.post('/api/coupons/validate', (req, res) => {
    db = ensureDatabase();
    const code = sanitizeStr(req.body?.code, 40).toUpperCase();
    const subtotal = Number(req.body?.subtotal || 0);
    const coupon = db.coupons.find((c) => c.code === code && c.active);
    if (!coupon) {
      res.status(404).json({ error: 'Invalid or expired coupon code.' });
      return;
    }
    if (subtotal < coupon.minOrder) {
      res.status(400).json({
        error: `Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for ${coupon.code}.`,
      });
      return;
    }
    const discountAmount = calculateDiscount(subtotal, coupon);
    res.json({ coupon, discountAmount });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    db = ensureDatabase();
    const name = sanitizeStr(req.body?.name, 80);
    const email = sanitizeStr(req.body?.email, 160).toLowerCase();
    const phone = sanitizeStr(req.body?.phone, 20);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !isValidEmail(email) || password.length < 6) {
      res.status(400).json({ error: 'Valid name, email, and password (min 6 characters) are required.' });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 12)}`,
      name,
      email,
      phone,
      address: '',
      city: '',
      state: '',
      pincode: '',
      wishlist: [],
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDatabase(db);

    const token = signToken({
      sub: newUser.id,
      role: 'customer',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    db = ensureDatabase();
    const email = sanitizeStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({
      sub: user.id,
      role: 'customer',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  // Auth: Me
  app.get('/api/auth/me', requireCustomerAuth, (req: AuthRequest, res) => {
    db = ensureDatabase();
    const user = db.users.find((u) => u.id === req.authPayload?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  // Account: Update profile
  app.put('/api/account/profile', requireCustomerAuth, (req: AuthRequest, res) => {
    db = ensureDatabase();
    const idx = db.users.findIndex((u) => u.id === req.authPayload?.sub);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const u = db.users[idx];
    db.users[idx] = {
      ...u,
      name: sanitizeStr(req.body?.name, 80) || u.name,
      phone: sanitizeStr(req.body?.phone, 20),
      address: sanitizeStr(req.body?.address, 250),
      city: sanitizeStr(req.body?.city, 80),
      state: sanitizeStr(req.body?.state, 80),
      pincode: sanitizeStr(req.body?.pincode, 12),
    };
    saveDatabase(db);
    res.json({ user: sanitizeUser(db.users[idx]) });
  });

  // Account: Toggle wishlist
  app.post('/api/account/wishlist', requireCustomerAuth, (req: AuthRequest, res) => {
    db = ensureDatabase();
    const idx = db.users.findIndex((u) => u.id === req.authPayload?.sub);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const productId = sanitizeStr(req.body?.productId, 80);
    if (!db.products.some((p) => p.id === productId)) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const current = db.users[idx].wishlist;
    const exists = current.includes(productId);
    db.users[idx].wishlist = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    saveDatabase(db);
    res.json({ wishlist: db.users[idx].wishlist });
  });

  // Account: My Orders
  app.get('/api/account/orders', requireCustomerAuth, (req: AuthRequest, res) => {
    db = ensureDatabase();
    const user = db.users.find((u) => u.id === req.authPayload?.sub);
    const orders = db.orders.filter(
      (o) => o.userId === req.authPayload?.sub || (user && o.customerEmail === user.email)
    );
    res.json({ orders });
  });

  // Checkout / Place Order (Server-authoritative pricing!)
  app.post('/api/orders', (req, res) => {
    db = ensureDatabase();
    const customerName = sanitizeStr(req.body?.customerName, 100);
    const customerEmail = sanitizeStr(req.body?.customerEmail, 160).toLowerCase();
    const customerPhone = sanitizeStr(req.body?.customerPhone, 20);
    const address = sanitizeStr(req.body?.shippingAddress?.address, 250);
    const city = sanitizeStr(req.body?.shippingAddress?.city, 80);
    const state = sanitizeStr(req.body?.shippingAddress?.state, 80);
    const pincode = sanitizeStr(req.body?.shippingAddress?.pincode, 12);
    const paymentMethod = sanitizeStr(req.body?.paymentMethod, 20) as PaymentMethod;
    const couponCode = sanitizeStr(req.body?.couponCode, 40).toUpperCase();
    const paymentReference = sanitizeStr(req.body?.paymentReference, 80);

    if (
      !customerName ||
      !isValidEmail(customerEmail) ||
      customerPhone.length < 8 ||
      !address ||
      !city ||
      !state ||
      pincode.length < 4
    ) {
      res.status(400).json({ error: 'Please complete all shipping and contact details.' });
      return;
    }

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Unsupported payment method selected.' });
      return;
    }

    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rawItems.length === 0 || rawItems.length > 30) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const productId = sanitizeStr(raw?.productId, 80);
      const qty = Number(raw?.quantity);
      if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 25) {
        res.status(400).json({ error: 'Invalid item quantity in bag.' });
        return;
      }
      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({ error: `Product ${productId} is no longer available.` });
        return;
      }
      if (product.stock < qty) {
        res.status(409).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
        return;
      }
      const color = sanitizeStr(raw?.color, 60) || product.colors[0] || 'Standard';
      const size = sanitizeStr(raw?.size, 60) || product.sizes[0] || 'Standard';
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        image: product.images[0] || IMG.kundan,
        price: product.discountPrice,
        color,
        size,
        quantity: qty,
      });
      subtotal += product.discountPrice * qty;
    }

    // Decrement stock safely
    for (const item of verifiedItems) {
      const pIdx = db.products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1) {
        db.products[pIdx].stock = Math.max(0, db.products[pIdx].stock - item.quantity);
      }
    }

    const coupon = couponCode ? db.coupons.find((c) => c.code === couponCode && c.active) : undefined;
    const discountAmount = calculateDiscount(subtotal, coupon);
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const deliveryCharge =
      afterDiscount >= db.settings.freeShippingThreshold ? 0 : db.settings.standardShippingFee;
    const totalAmount = afterDiscount + deliveryCharge;

    let userId: string | null = null;
    const token = extractBearer(req);
    if (token) {
      const payload = verifyToken(token);
      if (payload?.role === 'customer') userId = payload.sub;
    }

    const orderNum = `AUR-${1040 + db.orders.length + 1}`;
    const now = new Date().toISOString();
    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 10)}`,
      orderNumber: orderNum,
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: { address, city, state, pincode },
      items: verifiedItems,
      subtotal,
      discountAmount,
      couponCode: discountAmount > 0 && coupon ? coupon.code : null,
      deliveryCharge,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending COD' : 'Paid',
      transactionId:
        paymentReference ||
        (paymentMethod === 'COD'
          ? `COD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
          : `TXN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`),
      status: 'Confirmed',
      trackingNote: 'Order verified and queued at Aurelia Atelier dispatch studio.',
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    saveDatabase(db);
    res.status(201).json({ order });
  });

  // Public Order Tracking (Order Number + Email/Phone verification)
  app.get('/api/orders/track/:orderNumber', (req, res) => {
    db = ensureDatabase();
    const orderNumber = sanitizeStr(req.params.orderNumber, 40).toUpperCase();
    const contact = sanitizeStr(req.query.contact, 160).toLowerCase();
    const order = db.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);
    if (!order) {
      res.status(404).json({ error: 'No order found with that order number.' });
      return;
    }
    if (
      contact &&
      order.customerEmail.toLowerCase() !== contact &&
      order.customerPhone.replace(/\D/g, '') !== contact.replace(/\D/g, '')
    ) {
      res.status(403).json({ error: 'Email or phone number does not match this order.' });
      return;
    }
    // Redact full street address unless contact verified
    if (!contact) {
      res.json({
        order: {
          orderNumber: order.orderNumber,
          status: order.status,
          trackingNote: order.trackingNote,
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          items: order.items,
          shippingAddress: {
            city: order.shippingAddress.city,
            state: order.shippingAddress.state,
            address: 'Verify email or mobile to view full address',
            pincode: order.shippingAddress.pincode,
          },
        },
      });
      return;
    }
    res.json({ order });
  });

  // Newsletter
  app.post('/api/newsletter', (req, res) => {
    db = ensureDatabase();
    const email = sanitizeStr(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      saveDatabase(db);
    }
    res.json({ ok: true, message: 'Welcome to the Aurelia Inner Circle. Enjoy 10% off with AURELIA10.' });
  });

  // Contact Enquiry
  app.post('/api/contact', (req, res) => {
    db = ensureDatabase();
    const name = sanitizeStr(req.body?.name, 100);
    const email = sanitizeStr(req.body?.email, 160).toLowerCase();
    const phone = sanitizeStr(req.body?.phone, 20);
    const subject = sanitizeStr(req.body?.subject, 120) || 'General Jewellery Enquiry';
    const message = sanitizeStr(req.body?.message, 1000);
    if (!name || !isValidEmail(email) || !message) {
      res.status(400).json({ error: 'Name, valid email, and message are required.' });
      return;
    }
    const enquiry: ContactEnquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(enquiry);
    saveDatabase(db);
    res.status(201).json({ enquiry });
  });

  // Admin Auth Status
  app.get('/api/admin/status', (_req, res) => {
    db = ensureDatabase();
    const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      configured: envPasscodeActive || Boolean(db.adminPasswordHash),
      envPasscodeActive,
    });
  });

  // Admin First-Run Claim (locks itself once claimed or when env passcode is configured)
  app.post('/api/admin/claim', (req, res) => {
    db = ensureDatabase();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode || db.adminPasswordHash) {
      res.status(409).json({ error: 'Admin access is already configured. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 120) {
      res.status(400).json({ error: 'Admin passcode must be at least 6 characters.' });
      return;
    }
    db.adminPasswordHash = hashPassword(passcode);
    saveDatabase(db);

    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token });
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    db = ensureDatabase();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let ok = false;
    if (envPasscode) {
      ok = timingSafeStringMatch(passcode, envPasscode);
    } else if (db.adminPasswordHash) {
      ok = verifyPassword(passcode, db.adminPasswordHash);
    } else {
      res.status(400).json({ error: 'No admin passcode configured yet. Claim admin access first.' });
      return;
    }

    if (!ok) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  // Admin Dashboard Data
  app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
    db = ensureDatabase();
    const totalRevenue = db.orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const lowStockCount = db.products.filter((p) => p.stock <= 10).length;
    res.json({
      stats: {
        totalRevenue,
        totalOrders: db.orders.length,
        totalProducts: db.products.length,
        lowStockCount,
        totalCustomers: db.users.length,
        newsletterCount: db.newsletter.length,
      },
      products: db.products,
      orders: db.orders,
      enquiries: db.enquiries,
      settings: db.settings,
      coupons: db.coupons,
    });
  });

  // Admin: Create Product
  app.post('/api/admin/products', requireAdminAuth, (req, res) => {
    db = ensureDatabase();
    const name = sanitizeStr(req.body?.name, 140);
    const gender = sanitizeStr(req.body?.gender, 20) as Product['gender'];
    const category = sanitizeStr(req.body?.category, 60);
    const style = (sanitizeStr(req.body?.style, 40) || 'Traditional') as Product['style'];
    const price = Number(req.body?.price);
    const discountPrice = Number(req.body?.discountPrice);
    const stock = Number(req.body?.stock);
    const description = sanitizeStr(req.body?.description, 800);
    const material = sanitizeStr(req.body?.material, 200) || '22K Micro-Gold Plated Brass';
    const image = sanitizeStr(req.body?.image, 300) || IMG.kundan;

    if (
      !name ||
      !['women', 'men', 'unisex'].includes(gender) ||
      !category ||
      Number.isNaN(price) ||
      price <= 0 ||
      Number.isNaN(discountPrice) ||
      discountPrice <= 0 ||
      Number.isNaN(stock) ||
      stock < 0
    ) {
      res.status(400).json({ error: 'Valid product name, category, pricing, and stock are required.' });
      return;
    }

    const colors = Array.isArray(req.body?.colors)
      ? req.body.colors.map((c: unknown) => sanitizeStr(c, 50)).filter(Boolean)
      : ['Gold'];
    const sizes = Array.isArray(req.body?.sizes)
      ? req.body.sizes.map((s: unknown) => sanitizeStr(s, 50)).filter(Boolean)
      : ['Standard'];

    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugify(name)}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      gender,
      category,
      style,
      price,
      discountPrice: Math.min(price, discountPrice),
      description: description || 'Handcrafted imitation jewellery finished with anti-tarnish protection.',
      material,
      careInstructions: 'Store in airtight velvet pouch away from moisture and sprays.',
      colors: colors.length > 0 ? colors : ['Gold'],
      sizes: sizes.length > 0 ? sizes : ['Standard'],
      images: [image.startsWith('/') ? image : IMG.kundan],
      stock: Math.floor(stock),
      rating: 5.0,
      reviewCount: 0,
      isFeatured: Boolean(req.body?.isFeatured),
      isNewArrival: Boolean(req.body?.isNewArrival ?? true),
      isBestSeller: Boolean(req.body?.isBestSeller),
      isOffer: discountPrice < price,
      popularity: 80,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(product);
    saveDatabase(db);
    res.status(201).json({ product });
  });

  // Admin: Update Product
  app.put('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    db = ensureDatabase();
    const id = sanitizeStr(req.params.id, 100);
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = db.products[idx];
    const price = req.body?.price !== undefined ? Number(req.body.price) : existing.price;
    const discountPrice =
      req.body?.discountPrice !== undefined ? Number(req.body.discountPrice) : existing.discountPrice;
    const stock = req.body?.stock !== undefined ? Number(req.body.stock) : existing.stock;

    if (Number.isNaN(price) || price <= 0 || Number.isNaN(discountPrice) || discountPrice <= 0 || stock < 0) {
      res.status(400).json({ error: 'Invalid price or stock values.' });
      return;
    }

    db.products[idx] = {
      ...existing,
      name: sanitizeStr(req.body?.name, 140) || existing.name,
      price,
      discountPrice: Math.min(price, discountPrice),
      stock: Math.floor(stock),
      description: sanitizeStr(req.body?.description, 800) || existing.description,
      isFeatured: req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : existing.isFeatured,
      isNewArrival: req.body?.isNewArrival !== undefined ? Boolean(req.body.isNewArrival) : existing.isNewArrival,
      isBestSeller: req.body?.isBestSeller !== undefined ? Boolean(req.body.isBestSeller) : existing.isBestSeller,
      isOffer: discountPrice < price,
    };
    saveDatabase(db);
    res.json({ product: db.products[idx] });
  });

  // Admin: Delete Product
  app.delete('/api/admin/products/:id', requireAdminAuth, (req, res) => {
    db = ensureDatabase();
    const id = sanitizeStr(req.params.id, 100);
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Admin: Update Order Status
  app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    db = ensureDatabase();
    const id = sanitizeStr(req.params.id, 100);
    const idx = db.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = sanitizeStr(req.body?.status, 30) as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const trackingNote = sanitizeStr(req.body?.trackingNote, 200);
    db.orders[idx] = {
      ...db.orders[idx],
      status,
      trackingNote: trackingNote || `Order status updated to ${status}.`,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    res.json({ order: db.orders[idx] });
  });

  // Admin: Update Store Settings
  app.put('/api/admin/settings', requireAdminAuth, (req, res) => {
    db = ensureDatabase();
    const brandName = sanitizeStr(req.body?.brandName, 60) || db.settings.brandName;
    const tagline = sanitizeStr(req.body?.tagline, 120) || db.settings.tagline;
    const announcementText = sanitizeStr(req.body?.announcementText, 180) || db.settings.announcementText;
    const freeShippingThreshold =
      req.body?.freeShippingThreshold !== undefined
        ? Math.max(0, Number(req.body.freeShippingThreshold))
        : db.settings.freeShippingThreshold;
    const standardShippingFee =
      req.body?.standardShippingFee !== undefined
        ? Math.max(0, Number(req.body.standardShippingFee))
        : db.settings.standardShippingFee;

    db.settings = {
      ...db.settings,
      brandName,
      tagline,
      announcementText,
      freeShippingThreshold,
      standardShippingFee,
    };
    saveDatabase(db);
    res.json({ settings: db.settings });
  });

  // Serve Vite in dev, or dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aurelia & Co. storefront server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

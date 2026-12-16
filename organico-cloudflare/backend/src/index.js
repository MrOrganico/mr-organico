/* Mr Organico — Cloudflare Worker (backend + static assets)
   API: /api/auth/*  /api/club/me  /api/reviews/:productId  /api/orders  /api/health
   Orders are placed via WhatsApp for now; payment gateway connects later (after Enamad).
*/

const JSON_CT = { 'content-type': 'application/json; charset=utf-8' };
const PHONE_RE = /^09\d{9}$/;
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_CT, 'cache-control': 'no-store', 'strict-transport-security': 'max-age=31536000; includeSubDomains; preload', ...extraHeaders },
  });
}
const fail = (msg, status = 400) => json({ ok: false, error: msg }, status);
const enc = new TextEncoder();

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 100000, hash: 'SHA-256' },
    key, 256);
  return bytesToHex(new Uint8Array(bits));
}
function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}
function bytesToHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function randomHex(len = 32) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(len)));
}

async function readJson(req) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > 32768) throw new Error('payload_too_large');
  return await req.json();
}

function sessionCookie(token) {
  return `mo_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}`;
}
function clearCookie() {
  return 'mo_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0';
}
function cookieToken(req) {
  const raw = req.headers.get('cookie') || '';
  const m = raw.match(/(?:^|;\s*)mo_session=([^;]+)/);
  return m ? m[1] : null;
}

async function createSession(env, userId) {
  const token = randomHex(32);
  const expires = new Date(Date.now() + SESSION_MAX_AGE * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(token, userId, expires).run();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  return token;
}

const PUBLIC_USER = 'id, name, phone, points, role, created_at';
async function currentUser(env, req) {
  const token = cookieToken(req);
  if (!token) return null;
  const row = await env.DB.prepare(
    `SELECT u.${PUBLIC_USER.replace(/,/g, ', u.')} FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > datetime('now')`).bind(token).first();
  return row || null;
}

async function handleApi(req, env, url) {
  const path = url.pathname;

  if (path === '/api/health') return json({ ok: true, service: 'mr-organico' });

  /* ---------- Auth ---------- */
  if (path === '/api/auth/register' && req.method === 'POST') {
    const b = await readJson(req);
    const name = String(b.name || '').trim().slice(0, 60);
    const phone = String(b.phone || '').trim();
    const password = String(b.password || '');
    if (name.length < 2) return fail('نام را کامل وارد کنید.');
    if (!PHONE_RE.test(phone)) return fail('شماره موبایل معتبر نیست. مثال: 09123456789');
    if (password.length < 6) return fail('رمز عبور باید حداقل ۶ کاراکتر باشد.');
    const exists = await env.DB.prepare('SELECT id FROM users WHERE phone = ?').bind(phone).first();
    if (exists) return fail('این شماره قبلاً ثبت شده است. وارد شوید.', 409);
    const salt = randomHex(16);
    const hash = `${salt}:${await hashPassword(password, salt)}`;
    const res = await env.DB.prepare('INSERT INTO users (name, phone, password_hash) VALUES (?, ?, ?)')
      .bind(name, phone, hash).run();
    const token = await createSession(env, res.meta.last_row_id);
    const user = await env.DB.prepare(`SELECT ${PUBLIC_USER} FROM users WHERE id = ?`).bind(res.meta.last_row_id).first();
    return json({ ok: true, user }, 201, { 'set-cookie': sessionCookie(token) });
  }

  if (path === '/api/auth/login' && req.method === 'POST') {
    const b = await readJson(req);
    const phone = String(b.phone || '').trim();
    const password = String(b.password || '');
    const row = await env.DB.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first();
    if (!row) return fail('شماره یا رمز عبور اشتباه است.', 401);
    const [salt, stored] = String(row.password_hash).split(':');
    const hash = await hashPassword(password, salt);
    if (hash !== stored) return fail('شماره یا رمز عبور اشتباه است.', 401);
    const token = await createSession(env, row.id);
    const { password_hash, ...user } = row;
    return json({ ok: true, user }, 200, { 'set-cookie': sessionCookie(token) });
  }

  if (path === '/api/auth/logout' && req.method === 'POST') {
    const token = cookieToken(req);
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return json({ ok: true }, 200, { 'set-cookie': clearCookie() });
  }

  if (path === '/api/auth/me' && req.method === 'GET') {
    const user = await currentUser(env, req);
    if (!user) return fail('وارد نشده‌اید.', 401);
    return json({ ok: true, user });
  }

  if (path === '/api/club/me' && req.method === 'GET') {
    const user = await currentUser(env, req);
    if (!user) return fail('وارد نشده‌اید.', 401);
    const reviews = await env.DB.prepare(
      'SELECT id, product_id, rating, comment, status, created_at FROM reviews WHERE user_id = ? ORDER BY id DESC LIMIT 50')
      .bind(user.id).all();
    const orders = await env.DB.prepare(
      'SELECT id, customer_name, phone, items_json, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 50')
      .bind(user.id).all();
    return json({ ok: true, user, reviews: reviews.results, orders: orders.results });
  }

  /* ---------- Reviews ---------- */
  const reviewMatch = path.match(/^\/api\/reviews\/([\w-]+)$/);
  if (reviewMatch && req.method === 'GET') {
    const productId = reviewMatch[1];
    const list = await env.DB.prepare(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.product_id = ? AND r.status = 'approved' ORDER BY r.id DESC LIMIT 100`)
      .bind(productId).all();
    const agg = await env.DB.prepare(
      "SELECT COUNT(*) AS count, AVG(rating) AS avg FROM reviews WHERE product_id = ? AND status = 'approved'")
      .bind(productId).first();
    return json({ ok: true, reviews: list.results, count: agg?.count || 0, avg: agg?.avg ? Math.round(agg.avg * 10) / 10 : 0 });
  }

  if (path === '/api/reviews' && req.method === 'POST') {
    const user = await currentUser(env, req);
    if (!user) return fail('برای ثبت نظر ابتدا وارد شوید.', 401);
    const b = await readJson(req);
    const productId = String(b.productId || '').trim();
    const rating = Number(b.rating);
    const comment = String(b.comment || '').trim();
    if (!/^[\w-]+$/.test(productId)) return fail('محصول نامعتبر است.');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('امتیاز باید بین ۱ تا ۵ باشد.');
    if (comment.length < 2 || comment.length > 1000) return fail('متن نظر باید بین ۲ تا ۱۰۰۰ کاراکتر باشد.');
    await env.DB.prepare('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)')
      .bind(productId, user.id, rating, comment).run();
    return json({ ok: true, message: 'نظر شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.' }, 201);
  }

  /* ---------- Orders (WhatsApp checkout) ---------- */
  if (path === '/api/orders' && req.method === 'POST') {
    const b = await readJson(req);
    const customerName = String(b.customerName || '').trim().slice(0, 60);
    const phone = String(b.phone || '').trim();
    const address = String(b.address || '').trim().slice(0, 500);
    const note = String(b.note || '').trim().slice(0, 500);
    const items = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    if (customerName.length < 2) return fail('نام را کامل وارد کنید.');
    if (!PHONE_RE.test(phone)) return fail('شماره موبایل معتبر نیست.');
    if (!items.length) return fail('سبد خرید خالی است.');
    const safeItems = items.map((it) => ({
      id: String(it.id || '').slice(0, 32),
      name: String(it.name || '').slice(0, 160),
      variant: String(it.variant || '').slice(0, 80),
      qty: Math.min(Math.max(Number(it.qty) || 0, 1), 999),
      unitPrice: Math.max(Number(it.unitPrice) || 0, 0),
    })).filter((it) => it.id && it.name);
    if (!safeItems.length) return fail('اقلام سفارش معتبر نیستند.');
    const total = safeItems.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const user = await currentUser(env, req);
    const res = await env.DB.prepare(
      'INSERT INTO orders (user_id, customer_name, phone, address, items_json, total, note) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(user ? user.id : null, customerName, phone, address, JSON.stringify(safeItems), total, note).run();
    return json({ ok: true, orderId: res.meta.last_row_id, total }, 201);
  }

  return fail('یافت نشد.', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await handleApi(req, env, url);
    } catch (e) {
      if (e.message === 'payload_too_large') return fail('حجم درخواست بیش از حد مجاز است.', 413);
      if (e instanceof SyntaxError) return fail('داده ارسالی معتبر نیست.');
      console.error(e);
      return fail('خطای داخلی سرور.', 500);
    }
    // Static assets (frontend/) with cache + security headers
    const res = await env.ASSETS.fetch(req);
    const headers = new Headers(res.headers);
    headers.set('x-content-type-options', 'nosniff');
    headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains; preload');
    const p = url.pathname;
    if (p.startsWith('/assets/fonts/')) headers.set('cache-control', 'public, max-age=2592000, immutable');
    else if (p.startsWith('/assets/images/')) headers.set('cache-control', 'public, max-age=604800, stale-while-revalidate=86400');
    else if (p.startsWith('/css/') || p.startsWith('/js/') || p.startsWith('/assets/products.json'))
      headers.set('cache-control', 'public, max-age=86400, stale-while-revalidate=604800');
    else if ((res.headers.get('content-type') || '').includes('text/html'))
      headers.set('cache-control', 'public, max-age=0, must-revalidate');
    return new Response(res.body, { status: res.status, headers });
  },
};

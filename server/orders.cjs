const { createHash, randomUUID } = require('node:crypto');
const { Pool } = require('pg');
const { PRODUCTS, W_OPTIONS, hasWeights, priceFor, shippingFor } = require('../js/products');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let pool;
function db() {
  if (!process.env.DATABASE_URL) fail(503, 'ثبت سفارش آنلاین هنوز فعال نشده است.');
  return pool ||= new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000 });
}
function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
function onlineEnabled() {
  return !!process.env.ZARINPAL_MERCHANT_ID && /^https:\/\/[\w.-]+$/.test(process.env.STORE_ORIGIN || '');
}
function textField(value, max, optional = false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.trim().length > max) {
    fail(400, 'اطلاعات سفارش ناقص یا بیش از حد طولانی است.');
  }
  return value.trim();
}
function normalizeOrder(data) {
  if (!uuid.test(data?.key) || !['online', 'manual'].includes(data.method)) fail(400, 'درخواست نامعتبر است.');
  const customer = {
    name: textField(data.customer?.name, 100),
    phone: textField(data.customer?.phone, 20).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
      .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/^\+98/, '0'),
    city: textField(data.customer?.city, 100),
    address: textField(data.customer?.address ?? '', 600, true)
  };
  if (!/^09\d{9}$/.test(customer.phone)) fail(400, 'شماره موبایل معتبر وارد کنید.');
  if (!Array.isArray(data.items) || !data.items.length || data.items.length > 300 ||
      !Number.isSafeInteger(data.expectedTotal)) fail(400, 'سبد خرید نامعتبر است.');
  const items = data.items.map(row => {
    if (!row || typeof row.id !== 'string' || row.id.length > 50 ||
        !Number.isInteger(row.qty) || row.qty < 1 || row.qty > 99 ||
        (row.w != null && !W_OPTIONS.includes(row.w))) fail(400, 'تعداد یا وزن نامعتبر است.');
    return { id: row.id, qty: row.qty, w: row.w ?? null };
  });
  return { customer, items, expectedTotal: data.expectedTotal, method: data.method };
}
function quote(order) {
  const variants = new Map();
  let subtotal = 0;
  for (const { id, qty, w } of order.items) {
    const p = PRODUCTS.find(product => product.id === id);
    if (!p || p.stock === false) fail(409, 'یکی از کالاها موجود نیست.');
    const weight = hasWeights(p) ? w ?? 100 : null;
    const variant = id + '/' + weight;
    if (!hasWeights(p) && w !== null) fail(400, 'ردیف سبد خرید نامعتبر است.');
    const unitPrice = priceFor(p, weight);
    if (!Number.isSafeInteger(unitPrice) || unitPrice <= 0) fail(409, 'قیمت یکی از کالاها نیاز به استعلام دارد.');
    subtotal += unitPrice * qty;
    const quantity = (variants.get(variant)?.qty || 0) + qty;
    if (quantity > 99) fail(400, 'حداکثر تعداد هر کالا ۹۹ عدد است.');
    variants.set(variant, { id, name: p.name, qty: quantity, w: weight, unitPrice });
  }
  const lines = [...variants.values()];
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  if (total !== order.expectedTotal) fail(409, 'مبلغ سفارش تغییر کرده است. صفحه را تازه کنید و سبد خرید را بررسی کنید.');
  return { lines, shipping, total };
}
async function transaction(fn) {
  const client = await db().connect();
  try {
    await client.query('BEGIN');
    const value = await fn(client);
    await client.query('COMMIT');
    return value;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally { client.release(); }
}
async function saveOrder(data, clientAddress) {
  const order = normalizeOrder(data);
  const fingerprint = createHash('sha256').update(JSON.stringify(order)).digest('hex');
  return transaction(async client => {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [data.key]);
    const existing = (await client.query('SELECT * FROM store_orders WHERE checkout_key=$1', [data.key])).rows[0];
    if (existing) {
      if (existing.fingerprint !== fingerprint) fail(409, 'شناسه سفارش قبلاً برای سبد دیگری استفاده شده است.');
      return existing;
    }
    if (order.method === 'online' && !onlineEnabled()) fail(503, 'درگاه پرداخت در دسترس نیست.');
    const { lines, shipping, total } = quote(order);
    // Ten new orders per source in a ten-minute window. Idempotent retries consume no quota.
    const window = Math.floor(Date.now() / 600000);
    const bucket = createHash('sha256').update(window + '/' + clientAddress).digest('hex');
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 1))', [bucket]);
    const count = await client.query('SELECT count(*) FROM store_orders WHERE checkout_bucket=$1', [bucket]);
    if (Number(count.rows[0].count) >= 10) fail(429, 'سفارش‌های زیادی ثبت شده است. چند دقیقه دیگر تلاش کنید.');
    return (await client.query(`INSERT INTO store_orders
      (id, checkout_key, fingerprint, customer, items, shipping, total, payment_method, checkout_bucket)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [randomUUID(), data.key, fingerprint, order.customer, JSON.stringify(lines), shipping, total, order.method, bucket])).rows[0];
  });
}
function apiError(res, err) {
  return res.status(err.status || 503).json({ error: err.status ? err.message : 'سرویس در دسترس نیست. دوباره تلاش کنید.' });
}
module.exports = { db, fail, uuid, onlineEnabled, saveOrder, transaction, apiError };

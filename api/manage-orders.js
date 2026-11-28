const { createHash, timingSafeEqual } = require('node:crypto');
const { db, uuid, apiError } = require('../server/orders.cjs');
const { reconcileOrder } = require('../server/payment.cjs');
const digest = value => createHash('sha256').update(value).digest();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const secret = process.env.ORDERS_ADMIN_TOKEN;
  if (!secret || !timingSafeEqual(digest(req.headers.authorization || ''), digest('Bearer ' + secret))) {
    return res.status(401).json({ error: 'دسترسی مدیر لازم است.' });
  }
  try {
    if (req.method === 'GET') {
      const cursor = req.query.before;
      if (cursor && !uuid.test(cursor)) return res.status(400).end();
      const { rows } = await db().query(`SELECT id, created_at, customer, items, total, shipping,
        payment_method, paid_at, payment_ref, shipped_at FROM store_orders
        WHERE ($1::uuid IS NULL OR (created_at, id) < (SELECT created_at, id FROM store_orders WHERE id=$1))
        ORDER BY created_at DESC, id DESC LIMIT 51`, [cursor || null]);
      return res.json({ orders: rows.slice(0, 50), next: rows.length === 51 ? rows[49].id : null });
    }
    if (req.method !== 'POST') return res.setHeader('Allow', 'GET, POST').status(405).end();
    const id = req.body?.id;
    if (!uuid.test(id)) return res.status(400).end();
    if (req.body.action === 'reconcile') return res.json(await reconcileOrder(id));
    if (req.body.action !== 'ship') return res.status(400).end();
    const result = await db().query(`UPDATE store_orders SET shipped_at=coalesce(shipped_at, now())
      WHERE id=$1 AND (paid_at IS NOT NULL OR payment_method='manual')`, [id]);
    if (!result.rowCount) return res.status(409).json({ error: 'این سفارش آماده ارسال نیست.' });
    return res.json({ shipped: true });
  } catch (err) { return apiError(res, err); }
};

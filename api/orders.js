const { db, saveOrder, onlineEnabled, apiError } = require('../server/orders.cjs');
const { paymentLink } = require('../server/payment.cjs');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let order;
  try {
    if (req.method === 'GET') {
      if (!process.env.DATABASE_URL) return res.json({ available: false });
      await db().query('SELECT 1 FROM store_orders LIMIT 0');
      return res.json({ available: true, online: onlineEnabled() });
    }
    if (req.method !== 'POST') return res.setHeader('Allow', 'GET, POST').status(405).end();
    if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end();
    const address = process.env.VERCEL === '1' ? req.headers['x-vercel-forwarded-for'] : req.socket?.remoteAddress;
    order = await saveOrder(req.body, address || 'unknown');
    const payment = order.payment_method === 'online' ? await paymentLink(order.id) : {};
    return res.json({ orderId: order.id, total: Number(order.total), ...payment });
  } catch (err) {
    if (order) return res.status(err.status || 503).json({
      error: 'سفارش ذخیره شد اما پرداخت تکمیل نشد. با همین مشخصات دوباره تلاش کنید یا با فروشگاه تماس بگیرید.',
      orderId: order.id
    });
    return apiError(res, err);
  }
};

const { verifyPayment } = require('../server/payment.cjs');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET') return res.setHeader('Allow', 'GET').status(405).end();
  let status = 200, message, id = '';
  try {
    id = await verifyPayment(req.query.Authority, req.query.Status);
    message = 'پرداخت شما تأیید شد. کد پیگیری سفارش: ' + id;
  } catch (err) {
    status = err.status || 503;
    message = err.status ? err.message : 'تأیید پرداخت ممکن نشد. برای پیگیری، این صفحه را دوباره باز کنید.';
  }
  res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(`<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex"><title>نتیجه پرداخت | مستر ارگانیکو</title>
    <link rel="stylesheet" href="/css/styles.css"><main class="container section">
    <h1>نتیجه پرداخت</h1><p role="status">${message}</p><a href="/cart.html">بازگشت به سبد خرید</a>
    <a href="/contact.html">تماس با فروشگاه</a></main>
    ${id ? '<script src="/js/receipt.js" data-order="' + id + '"></script>' : ''}</html>`);
};

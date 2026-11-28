const { transaction, fail, onlineEnabled } = require('./orders.cjs');
const origin = 'https://payment.zarinpal.com';
const validAuthority = value => typeof value === 'string' && /^[A-Za-z0-9]{36}$/.test(value);
async function gateway(action, body) {
  if (!onlineEnabled()) fail(503, 'اتصال درگاه پیکربندی نشده است.');
  const response = await fetch(origin + '/pg/v4/payment/' + action + '.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, ...body }),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) fail(502, 'پاسخی از درگاه دریافت نشد.');
  return (await response.json()).data || {};
}
async function paymentLink(id) {
  return transaction(async client => {
    const { rows: [order] } = await client.query('SELECT * FROM store_orders WHERE id=$1 FOR UPDATE', [id]);
    if (order.paid_at) return { paid: true };
    let authority = order.authority;
    if (authority) {
      const state = await reconcile(client, order);
      if (state.paid) return { paid: true };
      if (['FAILED', 'REVERSED'].includes(state.status)) authority = null;
      else if (state.status !== 'IN_BANK') fail(502, 'وضعیت پرداخت قبلی مشخص نشد.');
    }
    if (!authority) {
      const data = await gateway('request', {
        amount: Number(order.total) * 10, currency: 'IRR', description: 'سفارش ' + id,
        callback_url: process.env.STORE_ORIGIN + '/api/payment-return'
      });
      if (data.code !== 100 || !validAuthority(data.authority)) fail(502, 'ایجاد پرداخت ممکن نشد. دوباره تلاش کنید.');
      authority = data.authority;
      await client.query('UPDATE store_orders SET authority=$1 WHERE id=$2', [authority, id]);
    }
    return { paymentUrl: origin + '/pg/StartPay/' + authority };
  });
}
async function reconcile(client, order) {
  if (order.paid_at) return { paid: true, ref: order.payment_ref };
  if (!order.authority) return { paid: false };
  const data = await gateway('inquiry', { authority: order.authority });
  if (data.code !== 100) fail(502, 'وضعیت پرداخت قبلی مشخص نشد. دوباره تلاش کنید.');
  if (['PAID', 'VERIFIED'].includes(data.status)) {
    return { paid: true, ref: await confirm(client, order) };
  }
  return { paid: false, status: data.status };
}
async function reconcileOrder(id) {
  return transaction(async client => {
    const { rows: [order] } = await client.query('SELECT * FROM store_orders WHERE id=$1 FOR UPDATE', [id]);
    if (!order || order.payment_method !== 'online') fail(404, 'سفارش آنلاین یافت نشد.');
    return reconcile(client, order);
  });
}
async function confirm(client, order) {
  const data = await gateway('verify', { authority: order.authority, amount: Number(order.total) * 10 });
  if (![100, 101].includes(data.code) || !/^[1-9]\d*$/.test(String(data.ref_id))) {
    fail(409, 'درگاه پرداخت را تأیید نکرد. برای پیگیری با فروشگاه تماس بگیرید.');
  }
  await client.query('UPDATE store_orders SET paid_at=now(), payment_ref=$1 WHERE id=$2 AND paid_at IS NULL',
    [String(data.ref_id), order.id]);
  return String(data.ref_id);
}
async function verifyPayment(authority, status) {
  if (!validAuthority(authority)) fail(400, 'شناسه پرداخت نامعتبر است.');
  return transaction(async client => {
    const { rows: [order] } = await client.query('SELECT * FROM store_orders WHERE authority=$1 FOR UPDATE', [authority]);
    if (!order) fail(404, 'سفارش یافت نشد.');
    if (!order.paid_at) {
      if (status !== 'OK') fail(400, 'پرداخت تأیید نشد. برای پیگیری یا تلاش دوباره به سبد خرید برگردید.');
      await confirm(client, order);
    }
    return order.id;
  });
}
module.exports = { paymentLink, verifyPayment, reconcileOrder };

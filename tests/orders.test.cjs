const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const orders = require('../api/orders.js');
const manage = require('../api/manage-orders.js');
const receipt = require('../api/payment-return.js');
const { db } = require('../server/orders.cjs');

async function call(handler, method, { body, query = {}, headers = {} } = {}) {
  const response = {
    code: 200, headers: {},
    setHeader(k, v) { this.headers[k] = v; return this; },
    status(code) { this.code = code; return this; },
    json(value) { this.body = value; }, send(value) { this.body = value; }, end() {}
  };
  await handler({ method, body, query, headers: { 'content-type': 'application/json', ...headers } }, response);
  return response;
}
test('checkout, fulfillment and gateway confirmation with PostgreSQL', {
  skip: !process.env.TEST_DATABASE_URL && 'Set TEST_DATABASE_URL to a disposable PostgreSQL database'
}, async t => {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.ORDERS_ADMIN_TOKEN = randomUUID();
  process.env.STORE_ORIGIN = 'https://store.example';
  delete process.env.ZARINPAL_MERCHANT_ID;
  const pool = db();
  await pool.query(fs.readFileSync(require.resolve('../server/schema.sql'), 'utf8'));
  const key = randomUUID();
  const onlineKey = randomUUID();
  const legacyKey = randomUUID();
  t.after(async () => {
    await pool.query('DELETE FROM store_orders WHERE checkout_key=ANY($1::uuid[])', [[key, onlineKey, legacyKey]]);
    await pool.end();
  });
  const body = { key, customer: { name: 'آزمایشی', phone: '۰۹۰۰۰۰۰۰۰۰۰', city: 'تهران' },
    method: 'manual', items: [{ id: 't08', w: 200, qty: 1 }, { id: 'p01', w: null, qty: 1 }],
    expectedTotal: 1330000 };
  const headers = { authorization: 'Bearer ' + process.env.ORDERS_ADMIN_TOKEN };
  assert.deepEqual((await call(orders, 'GET')).body, { available: true, online: false });
  assert.equal((await call(manage, 'GET')).code, 401);
  assert.equal((await call(orders, 'POST', { body: { ...body, expectedTotal: 1 } })).code, 409);
  assert.equal((await call(orders, 'POST', { body: { ...body, items: [{ id: 'p01', qty: -1 }] } })).code, 400);
  assert.equal((await call(orders, 'POST', { body: { ...body, items: [{ id: 'p01', qty: 1, w: 50 }] } })).code, 400);
  const [first, retry] = await Promise.all([call(orders, 'POST', { body }), call(orders, 'POST', { body })]);
  assert.equal(first.code, 200);
  assert.deepEqual(first.body, retry.body);
  assert.equal(first.body.total, body.expectedTotal);
  assert.equal((await call(orders, 'POST', { body: { ...body, customer: { ...body.customer, city: 'قم' } } })).code, 409);
  const legacy = { ...body, key: legacyKey, items: [{ id: 't15', qty: 1, w: null }, { id: 't15', qty: 1, w: 100 }], expectedTotal: 10000000 };
  const restored = await call(orders, 'POST', { body: legacy });
  assert.equal(restored.code, 200);
  const stored = (await pool.query('SELECT items FROM store_orders WHERE id=$1', [restored.body.orderId])).rows[0];
  assert.deepEqual(stored.items.map(({ qty, w }) => [qty, w]), [[2, 100]]);
  const list = (await call(manage, 'GET', { headers })).body.orders;
  assert.equal(list.find(o => o.id === first.body.orderId).customer.phone, '09000000000');
  assert.equal((await call(manage, 'POST', { headers, body: { id: first.body.orderId, action: 'ship' } })).body.shipped, true);

  process.env.ZARINPAL_MERCHANT_ID = randomUUID();
  const authority = 'A' + randomUUID().replaceAll('-', '') + '000';
  let requests = 0, verifies = 0, code = -51, inquiry = 'IN_BANK';
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const data = JSON.parse(options.body);
    if (url.endsWith('/inquiry.json')) return Response.json({ data: { status: inquiry, code: 100 } });
    assert.equal(data.amount, 50000000);
    if (url.endsWith('/request.json')) {
      requests++;
      assert.equal(data.currency, 'IRR');
      assert.equal(data.callback_url, 'https://store.example/api/payment-return');
      return Response.json({ data: { authority, code: 100 } });
    }
    assert.ok(url.endsWith('/verify.json'));
    assert.equal(data.authority, authority);
    verifies++;
    return Response.json({ data: { code, ref_id: 123456 } });
  });
  const pay = { ...body, key: onlineKey, method: 'online', items: [{ id: 't06', qty: 1, w: 1000 }], expectedTotal: 5000000 };
  const [payment, same] = await Promise.all([call(orders, 'POST', { body: pay }), call(orders, 'POST', { body: pay })]);
  assert.equal(payment.code, 200);
  assert.deepEqual(payment.body, same.body);
  assert.equal(requests, 1);
  assert.equal(payment.body.paymentUrl, 'https://payment.zarinpal.com/pg/StartPay/' + authority);
  const shipment = { headers, body: { id: payment.body.orderId, action: 'ship' } };
  assert.equal((await call(manage, 'POST', shipment)).code, 409);
  const callback = { query: { Authority: authority, Status: 'NOK' } };
  assert.equal((await call(receipt, 'GET', callback)).code, 400);
  assert.equal(verifies, 0);
  callback.query.Status = 'OK';
  assert.equal((await call(receipt, 'GET', callback)).code, 409);
  assert.equal((await call(manage, 'POST', shipment)).code, 409);
  code = 101; // Provider verified on a prior attempt whose response was lost.
  inquiry = 'PAID';
  const reconcile = await call(manage, 'POST', { headers, body: { id: payment.body.orderId, action: 'reconcile' } });
  assert.deepEqual(reconcile.body, { paid: true, ref: '123456' });
  const confirmed = await call(receipt, 'GET', callback);
  assert.equal(confirmed.code, 200);
  assert.ok(confirmed.body.includes(payment.body.orderId));
  assert.equal((await call(receipt, 'GET', callback)).code, 200);
  assert.equal(verifies, 2);
  assert.equal((await call(orders, 'POST', { body: pay })).body.paid, true);
  assert.equal((await call(manage, 'POST', shipment)).code, 200);
});

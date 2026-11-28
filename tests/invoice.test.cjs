const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const catalog = require('../js/products.js');

test('static cart issues a reusable unpaid quote and a matching receipt email without posting an order', async () => {
  const fields = new Map(), storage = new Map(), requests = [];
  const items = [{ id: 't08', w: 200, qty: 1 }, { id: 'p01', qty: 1 }];
  function byId(id) {
    if (!fields.has(id)) fields.set(id, { value: '', reportValidity: () => true, focus() {} });
    return fields.get(id);
  }
  const context = vm.createContext({ ...catalog, crypto: webcrypto, Response,
    PRICE_FMT: n => n.toLocaleString('fa-IR'), STORE_EMAIL: 'shop@example.test',
    document: { getElementById: byId, querySelector: () => null }, window: { addEventListener() {} },
    sessionStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    Cart: { read: () => items, snapshot: () => ({ items, generation: 'initial' }), total: () => 1250000 },
    fetch: async (_url, options) => { requests.push(options.method || 'GET'); return new Response('', { status: 404 }); }
  });
  for (const name of ['invoice', 'checkout']) vm.runInContext(fs.readFileSync('js/' + name + '.js', 'utf8'), context);
  await vm.runInContext('initCheckout()', context);
  byId('coName').value = 'آزمایشی'; byId('coCity').value = 'تهران'; byId('coPhone').value = '۰۹۰۰۰۰۰۰۰۰۰';
  const submit = () => byId('customerForm').onsubmit({ preventDefault() {} });
  await submit();
  const first = JSON.parse(storage.get('mo_last_invoice'));
  assert.match(first.id, /^MO-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  assert.ok(first.details.includes('09000000000'));
  assert.ok(first.details.includes('۱٬۳۳۰٬۰۰۰ تومان'));
  assert.ok(first.details.includes('۲۰۰ گرم'));
  assert.ok(byId('invoiceText').textContent.includes(first.id));
  assert.ok(decodeURIComponent(byId('emailReceipt').href).includes(first.id));
  assert.ok(decodeURIComponent(byId('emailInvoice').href).includes(first.id));
  assert.equal(byId('invoicePanel').hidden, false);
  await submit();
  assert.equal(JSON.parse(storage.get('mo_last_invoice')).id, first.id);
  byId('coCity').value = 'قم';
  await submit();
  assert.notEqual(JSON.parse(storage.get('mo_last_invoice')).id, first.id);
  byId('coPhone').value = '123';
  await submit();
  assert.match(byId('orderStatus').textContent, /موبایل معتبر/);
  assert.deepEqual(requests, ['GET']);

  // A short invoice fits in the mailto body even after percent encoding.
  const issueInvoice = vm.runInContext('invoiceView()', context);
  issueInvoice('نام\nشهر\r\nنشانی\rتلفن', 'next');
  const body = new URL(byId('emailInvoice').href).searchParams.get('body');
  assert.equal(body, byId('invoiceText').textContent.replace(/\r\n?|\n/g, '\r\n'));
});

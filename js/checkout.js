// The cart is local until the customer explicitly places an order.
async function initCheckout() {
  const section = document.getElementById('orderCheckout');
  const button = document.getElementById('placeOrder');
  const status = document.getElementById('orderStatus');
  let config;
  try {
    const response = await fetch('api/orders', { cache: 'no-store' });
    if (!response.ok) return;
    config = await response.json();
    if (!config.available) return;
  } catch { return; } // The static GitHub Pages store supports WhatsApp and phone orders.
  button.textContent = config.online ? 'ثبت سفارش و پرداخت آنلاین' : 'ثبت سفارش برای هماهنگی پرداخت';
  function showCheckout() { section.hidden = Cart.read().length === 0; }
  showCheckout();
  window.addEventListener('cartupdated', showCheckout);
  window.addEventListener('storage', event => {
    if (event.key === 'mo_cart') { initCartPage(); showCheckout(); }
  });
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = 'در حال ثبت سفارش…';
    try {
      const { generation, items } = Cart.snapshot();
      if (!items.length) { initCartPage(); showCheckout(); return; }
      const subtotal = Cart.total(items);
      const customer = {};
      for (const [key, id] of Object.entries({ name: 'coName', phone: 'coPhone', city: 'coCity', address: 'coAddr' })) {
        customer[key] = document.getElementById(id).value.trim();
      }
      const payload = { items, customer, expectedTotal: subtotal + shippingFor(subtotal),
        method: config.online ? 'online' : 'manual' };
      // Persist only a digest and a random key, so retrying a lost response is safe.
      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join('.');
      const pendingSlot = 'mo_pending_order:' + generation + ':' + digest;
      function getKey() {
        const existing = localStorage.getItem(pendingSlot);
        if (existing) return existing;
        const key = crypto.randomUUID();
        localStorage.setItem(pendingSlot, key);
        return key;
      }
      const key = navigator.locks ? await navigator.locks.request(pendingSlot, getKey) : getKey();
      const response = await fetch('api/orders', { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, key }) });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = (result.error || 'ثبت سفارش ممکن نشد.') + (result.orderId ? ' کد پیگیری: ' + result.orderId : '');
        return;
      }
      if (result.paymentUrl) {
        localStorage.setItem('mo_payment_cart:' + result.orderId, JSON.stringify({ pendingSlot, key, items, generation }));
        location.assign(result.paymentUrl);
        return;
      }
      const current = Cart.snapshot();
      if (current.generation === generation && JSON.stringify(current.items) === JSON.stringify(items)) Cart.clear();
      if (localStorage.getItem(pendingSlot) === key) localStorage.removeItem(pendingSlot);
      localStorage.removeItem('mo_payment_cart:' + result.orderId);
      initCartPage();
      status.textContent = (result.paid ? 'پرداخت تأیید شد.' : 'سفارش ثبت شد. برای هماهنگی پرداخت با شما تماس می‌گیریم.') +
        ' کد پیگیری: ' + result.orderId;
    } catch {
      status.textContent = 'نتیجه ثبت سفارش دریافت نشد. با همین سبد و مشخصات دوباره تلاش کنید.';
    } finally { button.disabled = false; }
  };
}

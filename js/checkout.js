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
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = 'در حال ثبت سفارش…';
    try {
      const items = Cart.read();
      const subtotal = Cart.total();
      const customer = {};
      for (const [key, id] of Object.entries({ name: 'coName', phone: 'coPhone', city: 'coCity', address: 'coAddr' })) {
        customer[key] = document.getElementById(id).value.trim();
      }
      const payload = { items, customer, expectedTotal: subtotal + shippingFor(subtotal),
        method: config.online ? 'online' : 'manual' };
      // Persist only a digest and a random key, so retrying a lost response is safe.
      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join('.');
      let pending = JSON.parse(sessionStorage.getItem('mo_pending_order') || 'null');
      if (pending?.digest !== digest) {
        pending = { digest, key: crypto.randomUUID() };
        sessionStorage.setItem('mo_pending_order', JSON.stringify(pending));
      }
      const response = await fetch('api/orders', { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, key: pending.key }) });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = (result.error || 'ثبت سفارش ممکن نشد.') + (result.orderId ? ' کد پیگیری: ' + result.orderId : '');
        return;
      }
      if (result.paymentUrl) {
        sessionStorage.setItem('mo_payment_cart', JSON.stringify({ id: result.orderId, items }));
        location.assign(result.paymentUrl);
        return;
      }
      if (JSON.stringify(Cart.read()) === JSON.stringify(items)) Cart.clear();
      sessionStorage.removeItem('mo_pending_order');
      initCartPage();
      status.textContent = (result.paid ? 'پرداخت تأیید شد.' : 'سفارش ثبت شد. برای هماهنگی پرداخت با شما تماس می‌گیریم.') +
        ' کد پیگیری: ' + result.orderId;
    } catch {
      status.textContent = 'نتیجه ثبت سفارش دریافت نشد. با همین سبد و مشخصات دوباره تلاش کنید.';
    } finally { button.disabled = false; }
  };
}

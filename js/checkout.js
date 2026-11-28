// The cart is local until the customer explicitly places an order.
async function initCheckout() {
  const section = document.getElementById('orderCheckout');
  const button = document.getElementById('placeOrder');
  const status = document.getElementById('orderStatus');
  const form = document.getElementById('customerForm');
  const issueInvoice = invoiceView();
  let config = { available: false, online: false };
  let busy = false;
  button.textContent = 'ثبت سفارش و پرداخت آنلاین';
  function showCheckout() { section.hidden = !config.online || !Cart.read().length; }
  window.addEventListener('cartupdated', showCheckout);
  window.addEventListener('storage', event => {
    if (event.key === 'mo_cart') { initCartPage(); showCheckout(); }
  });
  const ready = fetch('api/orders', { cache: 'no-store', signal: globalThis.AbortSignal?.timeout?.(4000) })
    .then(async response => { if (response.ok) config = await response.json(); })
    .catch(() => {}) // A static deployment still issues local invoices.
    .finally(showCheckout);
  form.onsubmit = event => { event.preventDefault(); return submit('manual'); };
  button.onclick = () => submit('online');
  async function submit(method) {
    if (busy || !form.reportValidity()) return;
    busy = true;
    const manualButton = document.querySelector('[type="submit"][form="customerForm"]');
    if (manualButton) manualButton.disabled = true;
    button.disabled = true;
    status.textContent = 'در حال آماده‌سازی سفارش…';
    try {
      const { generation, items } = Cart.snapshot();
      if (!items.length) { initCartPage(); showCheckout(); return; }
      const subtotal = Cart.total(items);
      const customer = {};
      for (const [key, id] of Object.entries({ name: 'coName', phone: 'coPhone', city: 'coCity', address: 'coAddr' })) {
        customer[key] = document.getElementById(id).value.trim();
      }
      customer.phone = customer.phone.replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
        .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/^\+98/, '0');
      if (!customer.name || !customer.city || !/^09\d{9}$/.test(customer.phone)) {
        status.textContent = 'نام، شهر و شماره موبایل معتبر وارد کنید.';
        return;
      }
      let details;
      if (method === 'manual') {
        try { details = invoiceDetails(customer, items); }
        catch (err) { status.textContent = err.message; return; }
      }
      await ready;
      if (method === 'manual' && !config.available) {
        issueInvoice(details, generation);
        status.textContent = 'پیش‌فاکتور آماده است. برای هماهنگی، آن را برای فروشگاه بفرستید.';
        return;
      }
      const payload = { items, customer, expectedTotal: subtotal + shippingFor(subtotal), method };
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
      if (method === 'manual') issueInvoice(details, generation, result.orderId);
      const current = Cart.snapshot();
      if (current.generation === generation && JSON.stringify(current.items) === JSON.stringify(items)) Cart.clear();
      if (localStorage.getItem(pendingSlot) === key) localStorage.removeItem(pendingSlot);
      localStorage.removeItem('mo_payment_cart:' + result.orderId);
      initCartPage();
      status.textContent = (result.paid ? 'پرداخت تأیید شد.' : 'سفارش ثبت شد. برای هماهنگی پرداخت با شما تماس می‌گیریم.') +
        ' کد پیگیری: ' + result.orderId;
    } catch {
      status.textContent = 'نتیجه ثبت سفارش دریافت نشد. با همین سبد و مشخصات دوباره تلاش کنید.';
    } finally {
      busy = false;
      button.disabled = false;
      if (manualButton) manualButton.disabled = false;
    }
  }
}

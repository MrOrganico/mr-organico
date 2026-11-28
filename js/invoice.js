function invoiceDetails(customer, items) {
  const lines = ['نام: ' + customer.name, 'موبایل: ' + customer.phone, 'شهر: ' + customer.city];
  if (customer.address) lines.push('نشانی: ' + customer.address);
  lines.push('');
  let subtotal = 0;
  for (const { id, qty, w } of items) {
    const p = PRODUCTS.find(p => p.id === id);
    if (!p || p.stock === false || !Number.isInteger(qty) || qty < 1 || qty > 99 ||
        (w != null && (!hasWeights(p) || !W_OPTIONS.includes(w)))) {
      throw new Error('موجودی، تعداد یا وزن یکی از کالاها تغییر کرده است. سبد خرید را بررسی کنید.');
    }
    const weight = hasWeights(p) ? w ?? 100 : null;
    const amount = priceFor(p, weight);
    if (!(amount > 0)) throw new Error('قیمت یکی از کالاها نیاز به استعلام دارد.');
    subtotal += amount * qty;
    const unit = weight ? W_LABEL[weight] : p.unit;
    lines.push(`${p.name} [${id}]${unit ? ' — ' + unit : ''}`,
      `${qty.toLocaleString('fa-IR')} × ${PRICE_FMT(amount)} = ${PRICE_FMT(qty * amount)} تومان`);
  }
  const shipping = shippingFor(subtotal);
  lines.push('', 'جمع کالاها: ' + PRICE_FMT(subtotal) + ' تومان',
    'ارسال: ' + (shipping ? PRICE_FMT(shipping) + ' تومان' : 'رایگان'),
    'مبلغ پیش‌فاکتور: ' + PRICE_FMT(subtotal + shipping) + ' تومان',
    'روش پرداخت: کارت‌به‌کارت پس از هماهنگی با فروشگاه',
    'وضعیت: در انتظار تأیید پرداخت توسط فروشگاه');
  return lines.join('\n');
}

function invoiceView() {
  const byId = id => document.getElementById(id);
  let current;
  try { current = JSON.parse(sessionStorage.getItem('mo_last_invoice')); } catch { /* Optional tab history. */ }
  function show(invoice, focus) {
    const { id, date, details } = invoice;
    const text = ['پیش‌فاکتور مستر ارگانیکو — ' + id, 'تاریخ: ' + date, details].join('\n');
    const subject = encodeURIComponent('پیش‌فاکتور مستر ارگانیکو ' + id);
    const mail = 'mailto:' + STORE_EMAIL + '?subject=' + subject;
    const fullMail = mail + '&body=' + encodeURIComponent(text.replace(/\r\n?|\n/g, '\r\n'));
    const longMail = fullMail.length > 1900;
    byId('invoiceText').textContent = text;
    byId('invoiceHint').textContent = (longMail
      ? 'متن فاکتور را در ایمیل کپی یا فایل متنی آن را پیوست کنید.'
      : 'پیش‌فاکتور را بررسی کنید، سپس ایمیل را باز کنید و دکمهٔ ارسال را بزنید.') +
      ' ایمیل فروشگاه: ' + STORE_EMAIL;
    byId('emailInvoice').href = longMail ? mail : fullMail;
    byId('emailReceipt').href = 'mailto:' + STORE_EMAIL + '?subject=' +
      encodeURIComponent('رسید کارت‌به‌کارت ' + id) + '&body=' +
      encodeURIComponent('سلام، رسید واریز برای پیش‌فاکتور ' + id + ' را پیوست می‌کنم. لطفاً دریافت وجه را تأیید کنید.');
    byId('copyInvoice').onclick = async () => {
      try { await navigator.clipboard.writeText(text); byId('orderStatus').textContent = 'متن پیش‌فاکتور کپی شد.'; }
      catch { byId('orderStatus').textContent = 'متن پیش‌فاکتور را انتخاب و کپی کنید یا فایل متنی را ذخیره کنید.'; }
    };
    byId('saveInvoice').onclick = () => {
      const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url; link.download = 'MrOrganico-' + id + '.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    byId('invoicePanel').hidden = false;
    if (focus) byId('invoiceHeading').focus();
  }
  if (current && typeof current.id === 'string' && typeof current.details === 'string') show(current, false);
  return (details, generation, orderId) => {
    if (!current || current.details !== details || current.generation !== generation || (orderId && current.id !== orderId)) {
      const reference = orderId || 'MO-' + Array.from(crypto.getRandomValues(new Uint16Array(3)),
        n => n.toString(16).padStart(4, '0')).join('-').toUpperCase();
      current = { details, generation, id: reference,
        date: new Date().toLocaleString('fa-IR', { timeZone: 'Asia/Tehran' }) };
      try { sessionStorage.setItem('mo_last_invoice', JSON.stringify(current)); } catch { /* Still available to copy or save. */ }
    }
    show(current, true);
  };
}

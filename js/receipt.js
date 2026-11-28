// Clear only the cart that actually made this verified payment.
try {
  const pending = JSON.parse(localStorage.getItem('mo_payment_cart') || 'null');
  if (pending?.id === document.currentScript.dataset.order) {
    if (localStorage.getItem('mo_cart') === JSON.stringify(pending.items)) localStorage.removeItem('mo_cart');
    localStorage.removeItem('mo_payment_cart');
    localStorage.removeItem('mo_pending_order');
  }
} catch { /* The server receipt also works when storage is unavailable. */ }

// Clear only the cart that actually made this verified payment.
try {
  const pending = JSON.parse(sessionStorage.getItem('mo_payment_cart') || 'null');
  if (pending?.id === document.currentScript.dataset.order) {
    if (localStorage.getItem('mo_cart') === JSON.stringify(pending.items)) localStorage.removeItem('mo_cart');
    sessionStorage.removeItem('mo_payment_cart');
    sessionStorage.removeItem('mo_pending_order');
  }
} catch { /* The server receipt also works when storage is unavailable. */ }

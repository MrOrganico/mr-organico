// Each receipt owns its checkout key and item snapshot, including across tabs.
try {
  const receiptSlot = 'mo_payment_cart:' + document.currentScript.dataset.order;
  const pending = JSON.parse(localStorage.getItem(receiptSlot) || 'null');
  if (pending && localStorage.getItem(pending.pendingSlot) === pending.key) {
    if (localStorage.getItem('mo_cart') === JSON.stringify(pending.items)) localStorage.removeItem('mo_cart');
    localStorage.removeItem(pending.pendingSlot);
  }
  localStorage.removeItem(receiptSlot);
} catch { /* The server receipt also works when storage is unavailable. */ }

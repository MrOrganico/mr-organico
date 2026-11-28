// Each receipt owns its checkout key and item snapshot, including across tabs.
try {
  const receiptSlot = 'mo_payment_cart:' + document.currentScript.dataset.order;
  const pending = JSON.parse(localStorage.getItem(receiptSlot) || 'null');
  if (pending && localStorage.getItem(pending.pendingSlot) === pending.key) {
    const generation = localStorage.getItem('mo_cart_generation') || 'initial';
    if (generation === pending.generation && localStorage.getItem('mo_cart') === JSON.stringify(pending.items)) {
      localStorage.setItem('mo_cart_generation', document.currentScript.dataset.order);
      localStorage.removeItem('mo_cart');
    }
    localStorage.removeItem(pending.pendingSlot);
  }
  localStorage.removeItem(receiptSlot);
} catch { /* The server receipt also works when storage is unavailable. */ }

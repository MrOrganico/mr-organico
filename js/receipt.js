// Each receipt owns its checkout key and item snapshot, including across tabs.
try {
  const receiptSlot = 'mo_payment_cart:' + document.currentScript.dataset.order;
  const pending = JSON.parse(localStorage.getItem(receiptSlot) || 'null');
  if (pending && localStorage.getItem(pending.pendingSlot) === pending.key) {
    const stored = JSON.parse(localStorage.getItem('mo_cart') || '[]');
    const cart = Array.isArray(stored) ? { generation: 'initial', items: stored } : stored;
    if (cart?.generation === pending.generation && JSON.stringify(cart.items) === JSON.stringify(pending.items)) {
      localStorage.setItem('mo_cart', JSON.stringify({ generation: document.currentScript.dataset.order, items: [] }));
    }
    localStorage.removeItem(pending.pendingSlot);
  }
  localStorage.removeItem(receiptSlot);
} catch { /* The server receipt also works when storage is unavailable. */ }

(() => {
  const byId = id => document.getElementById(id);
  const orders = byId('orders'), status = byId('status');
  let token = '', next = null;
  async function request(path, options = {}) {
    const response = await fetch('api/manage-orders' + path, { ...options, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
    if (!response.ok) throw Error(response.status === 401 ? 'کلید مدیریت پذیرفته نشد.' : 'دریافت یا ذخیره سفارش ممکن نشد.');
    return response.json();
  }
  function orderCard(order) {
    const card = document.createElement('section');
    card.className = 'cart-box';
    function line(text, tag = 'p') {
      const el = document.createElement(tag);
      el.textContent = text;
      card.append(el);
    }
    const customer = order.customer;
    line('سفارش ' + order.id, 'h2');
    line(new Date(order.created_at).toLocaleString('fa-IR'));
    line([customer.name, customer.phone, customer.city, customer.address].filter(Boolean).join(' — '));
    for (const item of order.items) {
      line(item.name + (item.w ? ' — ' + item.w + ' گرم' : '') + ' × ' + item.qty + ' — ' +
        (item.unitPrice * item.qty).toLocaleString('fa-IR') + ' تومان');
    }
    line('ارسال: ' + order.shipping.toLocaleString('fa-IR') + ' تومان');
    line('جمع سفارش: ' + Number(order.total).toLocaleString('fa-IR') + ' تومان');
    line(order.paid_at ? 'پرداخت تأیید شده — ' + order.payment_ref :
      order.payment_method === 'online' ? 'در انتظار پرداخت درگاه' : 'پرداخت با هماهنگی فروشگاه');
    if (order.shipped_at) line('ارسال شده');
    else if (order.paid_at || order.payment_method === 'manual') {
      const ship = document.createElement('button');
      ship.className = 'btn btn-ghost';
      ship.textContent = 'ثبت ارسال';
      ship.onclick = async () => {
        ship.disabled = true;
        try {
          await request('', { method: 'POST', body: JSON.stringify({ id: order.id, action: 'ship' }) });
          ship.replaceWith(document.createTextNode('ارسال شده'));
        } catch (err) { status.textContent = err.message; ship.disabled = false; }
      };
      card.append(ship);
    }
    if (!order.paid_at && order.payment_method === 'online') {
      const check = document.createElement('button');
      check.className = 'btn btn-ghost';
      check.textContent = 'استعلام پرداخت';
      check.onclick = async () => {
        check.disabled = true;
        try {
          const result = await request('', { method: 'POST', body: JSON.stringify({ id: order.id, action: 'reconcile' }) });
          if (result.paid) {
            card.replaceWith(orderCard({ ...order, paid_at: true, payment_ref: result.ref }));
            status.textContent = 'پرداخت تأیید شد.';
          } else status.textContent = 'درگاه هنوز پرداخت موفقی برای این سفارش گزارش نکرده است.';
        } catch (err) { status.textContent = err.message; }
        finally { check.disabled = false; }
      };
      card.append(check);
    }
    return card;
  }
  async function load() {
    byId('more').disabled = true;
    try {
      const result = await request(next ? '?before=' + encodeURIComponent(next) : '');
      result.orders.forEach(order => orders.append(orderCard(order)));
      next = result.next;
      byId('more').hidden = !next;
      byId('login').hidden = true;
      byId('logout').hidden = false;
      status.textContent = orders.childElementCount ? '' : 'سفارشی ثبت نشده است.';
    } catch (err) { status.textContent = err.message; }
    finally { byId('more').disabled = false; }
  }
  byId('login').onsubmit = async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    button.disabled = true;
    token = byId('adminToken').value;
    await load();
    byId('adminToken').value = '';
    button.disabled = false;
  };
  byId('more').onclick = load;
  byId('logout').onclick = () => location.reload();
})();

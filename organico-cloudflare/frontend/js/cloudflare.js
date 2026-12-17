/* Mr Organico — Cloudflare layer: real club + real product reviews (D1)
   Loaded after shop.js/app.js. Enhances the original frontend without changing its look:
   - club.html: real register/login/session (replaces localStorage-only logic)
   - product.html: real approved reviews from D1 + real review form (logged-in only)
   - cart checkout: also saves order to D1 (WhatsApp still opens as before)
*/
(function () {
  'use strict';
  const page = location.pathname.split('/').pop() || 'index.html';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const faNum = (n) => Number(n || 0).toLocaleString('fa-IR');
  const fmtDate = (s) => {
    const d = new Date(String(s).replace(' ', 'T') + (String(s).includes('T') ? '' : 'Z'));
    return isNaN(d) ? s : d.toLocaleString('fa-IR');
  };
  async function api(path, opts = {}) {
    const r = await fetch(path, opts);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'خطایی رخ داد.');
    return d;
  }
  const apiPost = (path, body) => api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const starRow = (r) => '★★★★★'.slice(0, Math.max(0, Math.min(5, Math.round(r)))) + '☆☆☆☆☆'.slice(0, 5 - Math.max(0, Math.min(5, Math.round(r))));

  /* ═══════════ CLUB ═══════════ */
  async function initClub() {
    const authBox = document.getElementById('authBox');
    if (!authBox) return;

    // override original localStorage handlers (originals are noops after this if replaced)
    const regForm = document.getElementById('regForm');
    const loginForm = document.getElementById('loginForm');

    async function showDashboard() {
      const d = await api('/api/club/me');
      const u = d.user;
      const since = fmtDate(u.created_at).split(',')[0];
      authBox.innerHTML = `
        <div class="member-card">
          <div class="avatar">${esc(u.name.trim()[0] || 'م')}</div>
          <h2>${esc(u.name)}</h2>
          <div class="since">عضو باشگاه از ${esc(since)} • ${esc(u.phone)}</div>
          <div class="member-stats">
            <div><b>${faNum(u.points)}</b><span>امتیاز فعلی</span></div>
            <div><b>MO-${String(u.id).padStart(4, '0')}</b><span>شماره عضویت</span></div>
            <div><b>${faNum(d.orders.length)}</b><span>سفارش ثبت‌شده</span></div>
          </div>
        </div>
        <div style="display:grid;gap:16px;margin-top:18px">
          <div>
            <h3 style="margin:0 0 10px;font-size:1rem">نظرهای من</h3>
            ${d.reviews.length ? d.reviews.map((r) => `
              <div class="rev-item" style="margin-bottom:10px">
                <div class="rev-head"><b>${esc(r.rating)}★</b><span class="rev-tag">${r.status === 'approved' ? 'منتشر شده' : r.status === 'rejected' ? 'رد شده' : 'در انتظار تأیید'}</span>
                <a href="/product.html?id=${encodeURIComponent(r.product_id)}" style="text-decoration:underline">مشاهده محصول</a></div>
                <p>${esc(r.comment)}</p>
              </div>`).join('') : '<p style="color:var(--ink-soft);font-size:.88rem">هنوز نظری ثبت نکرده‌اید. از صفحه هر محصول می‌توانید نظر واقعی ثبت کنید.</p>'}
          </div>
          <div>
            <h3 style="margin:0 0 10px;font-size:1rem">سفارش‌های من</h3>
            ${d.orders.length ? d.orders.map((o) => {
              let items = [];
              try { items = JSON.parse(o.items_json); } catch (e) { /* ignore */ }
              return `<div class="rev-item" style="margin-bottom:10px">
                <div class="rev-head"><b>سفارش #${faNum(o.id)}</b><span class="rev-tag">${esc(o.status)}</span><span>${esc(fmtDate(o.created_at))}</span></div>
                <p style="font-size:.88rem">${items.map((it) => `${esc(it.name)} (${esc(it.variant)}) × ${faNum(it.qty)}`).join('، ')}</p>
                <p style="font-size:.88rem"><b>جمع: ${faNum(o.total)} تومان</b></p>
              </div>`;
            }).join('') : '<p style="color:var(--ink-soft);font-size:.88rem">هنوز سفارشی ثبت نکرده‌اید.</p>'}
          </div>
          <a class="btn btn-gold" href="/products.html">شروع خرید ✨</a>
          <button class="btn btn-ghost" id="cfLogout" type="button">خروج از حساب</button>
        </div>`;
      document.getElementById('cfLogout').onclick = async () => {
        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        location.reload();
      };
    }

    if (regForm) {
      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = document.getElementById('regMsg');
        msg.className = 'form-msg';
        try {
          const pass = document.getElementById('rPass').value;
          const pass2 = document.getElementById('rPass2').value;
          if (pass !== pass2) throw new Error('رمز عبور و تکرار آن یکسان نیستند.');
          await apiPost('/api/auth/register', {
            name: document.getElementById('rName').value.trim(),
            phone: document.getElementById('rPhone').value.trim(),
            password: pass,
          });
          msg.textContent = 'عضویت انجام شد! خوش آمدید 🎉 در حال ورود به پنل';
          msg.classList.add('ok');
          setTimeout(showDashboard, 500);
        } catch (err) { msg.textContent = err.message; msg.classList.add('err'); }
      }, true);
    }
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const msg = document.getElementById('loginMsg');
        msg.className = 'form-msg';
        try {
          await apiPost('/api/auth/login', {
            phone: document.getElementById('lPhone').value.trim(),
            password: document.getElementById('lPass').value,
          });
          msg.textContent = 'خوش برگشتی 👋';
          msg.classList.add('ok');
          await showDashboard();
        } catch (err) { msg.textContent = err.message; msg.classList.add('err'); }
      }, true);
    }
    // already logged in?
    try { await showDashboard(); } catch (e) { /* guest: keep original forms */ }
    // benefits icons (original club.html sets them; ensure they exist)
    document.querySelectorAll('.b-ic[data-i]').forEach((el) => { if (typeof I !== 'undefined' && I[el.dataset.i]) el.innerHTML = I[el.dataset.i]; });
  }

  /* ═══════════ PRODUCT: real reviews ═══════════ */
  async function enhanceProductReviews() {
    const id = new URLSearchParams(location.search).get('id');
    if (!id) return;
    const list = document.querySelector('.rev-list');
    const formBox = document.querySelector('.rev-form');
    if (!list || !formBox) return;

    let data = null;
    try { data = await api('/api/reviews/' + encodeURIComponent(id)); } catch (e) { return; }

    // Replace fake base reviews with real approved ones (keep the visual design)
    if (data.count > 0) {
      list.innerHTML = data.reviews.map((r) => `
        <div class="rev-item">
          <div class="rev-head"><b>${esc(r.user_name)}</b><span class="stars">${starRow(r.rating)}</span><span class="rev-tag">نظر واقعی مشتری</span></div>
          <p>${esc(r.comment)}</p>
          <div style="font-size:.75rem;color:var(--ink-soft)">${esc(fmtDate(r.created_at))}</div>
        </div>`).join('');
      // update header count/rating if present
      const ratingBox = document.querySelector('.pd-rating');
      if (ratingBox) {
        ratingBox.innerHTML = `<span class="stars">${starRow(data.avg)}</span>
          <span>${Number(data.avg).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} از ۵</span>
          <span class="dot-sep">•</span>
          <a href="#pdReviews">${faNum(data.count)} دیدگاه واقعی</a>`;
      }
    } else {
      list.innerHTML = '<p style="color:var(--ink-soft)">هنوز نظر واقعی‌ای برای این محصول ثبت نشده است؛ اولین نفر باشید.</p>';
    }

    // Real form: logged-in only. Original form writes to localStorage — replace its submit.
    const me = await fetch('/api/auth/me').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!me) {
      formBox.innerHTML = `<h4>نظرات واقعی مشتریان</h4>
        <p style="color:var(--ink-soft);font-size:.9rem;line-height:2">برای ثبت نظر واقعی ابتدا وارد باشگاه مشتریان شوید یا ثبت‌نام کنید.<br>
        <a class="btn btn-gold" style="margin-top:10px" href="/club.html">ورود / عضویت در باشگاه</a></p>`;
      return;
    }
    const nameInput = document.getElementById('revName');
    const rateSel = document.getElementById('revRate');
    const textInput = document.getElementById('revText');
    const sendBtn = document.getElementById('revSend');
    if (nameInput) { nameInput.value = me.user.name || ''; nameInput.placeholder = 'نام شما (' + (me.user.name || '') + ')'; }
    if (sendBtn) {
      sendBtn.onclick = async () => {
        try {
          if (!textInput || textInput.value.trim().length < 2) throw new Error('متن نظر را بنویسید.');
          await apiPost('/api/reviews', { productId: id, rating: Number(rateSel.value), comment: textInput.value.trim() });
          toast('نظر شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود ✅');
          textInput.value = '';
          // show as pending in the list immediately (marked)
          const pending = document.createElement('div');
          pending.className = 'rev-item mine';
          pending.innerHTML = `<div class="rev-head"><b>${esc(me.user.name)}</b><span class="rev-tag">در انتظار تأیید</span><span class="stars">${starRow(Number(rateSel.value))}</span></div><p>${esc(textInput.value || '')}</p>`;
          list.prepend(pending);
        } catch (err) { toast(err.message); }
      };
    }
  }

  /* ═══════════ CART: save order to D1 too ═══════════ */
  function enhanceCart() {
    // original checkout opens WhatsApp; we additionally save the order server-side.
    // Hook clicks on the checkout button (fires after original handler reads values).
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('#checkoutBtn');
      if (!btn) return;
      try {
        const name = (document.getElementById('coName')?.value || '').trim();
        const phone = (document.getElementById('coPhone')?.value || '').trim();
        const city = (document.getElementById('coCity')?.value || '').trim();
        const addr = (document.getElementById('coAddr')?.value || '').trim();
        let items = [];
        try { items = JSON.parse(localStorage.getItem('mo_cart') || '[]'); } catch (err) { items = []; }
        if (!name || !/^09\d{9}$/.test(phone) || !items.length) return; // original flow will toast
        const lines = items.map((item) => getCartLine(item)).filter(Boolean);
        const detailed = lines.map((line) => ({
          id: line.id,
          name: line.name,
          variant: line.variant,
          qty: line.qty,
          unitPrice: line.unitPrice,
        }));
        const blendNotes = lines.filter((line) => line.custom).map((line) => `${line.name}: ${line.summary}`).join('\n').slice(0, 500);
        await apiPost('/api/orders', { customerName: name, phone, address: [city, addr].filter(Boolean).join(' - '), items: detailed, note: blendNotes });
      } catch (err) { /* non-blocking: WhatsApp flow continues */ }
    }, true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (page === 'club.html') initClub().catch(() => {});
    if (page === 'product.html') {
      // wait for original initProduct() to render, then enhance
      const t = setInterval(() => {
        if (document.querySelector('.rev-list')) { clearInterval(t); enhanceProductReviews().catch(() => {}); }
      }, 150);
      setTimeout(() => clearInterval(t), 6000);
    }
    if (page === 'cart.html') enhanceCart();
  });
})();

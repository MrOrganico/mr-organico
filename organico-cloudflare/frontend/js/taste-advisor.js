/* Mr.OrgaNico — مشاور سه‌مرحله‌ای انتخاب توتون؛ نسخه داخل صفحه و مودال */
(function () {
  'use strict';

  const WA_NUMBER = '989109204131';
  const initialState = () => ({ step: 1, method: null, strengthPref: null, flavorPref: null });
  const steps = [
    {
      key: 'method',
      title: 'شما معمولاً از چه ابزاری برای کشیدن استفاده می‌کنید؟',
      options: [
        { value: 'cigarette', label: 'سیگار دست‌پیچ', desc: 'سوخت یکنواخت، کات مناسب پیچ و بدون افزودنی شیمیایی' },
        { value: 'pipe', label: 'پیپ چوبی کلاسیک', desc: 'خنک‌سوز، مناسب کاسه پیپ و حفظ عطر طبیعی برگ' },
        { value: 'both', label: 'هر دو / در حال تجربه ذائقه‌های جدید', desc: 'گزینه‌های همه‌کاره برای سیگار و پیپ' },
      ],
    },
    {
      key: 'strengthPref',
      title: 'میزان گیرایی و سنگینی مطلوب شما چقدر است؟',
      options: [
        { value: 'mild', label: 'ملایم و نرم', desc: 'سبک و روان، مناسب مصرف روزمره بدون سنگینی زیاد' },
        { value: 'medium', label: 'متوسط و اصیل', desc: 'تعادل مناسب بین عطر، بدنه‌ی دود و گیرایی استاندارد' },
        { value: 'strong', label: 'سنگین و پرگیرایی', desc: 'بدنه قوی و گیرایی بالا برای علاقه‌مندان به طعم‌های عمیق' },
      ],
    },
    {
      key: 'flavorPref',
      title: 'چه نوت طعمی شما را به وجد می‌آورد؟',
      options: [
        { value: 'sweet', label: 'عطر ملایم، طبیعی و طلایی', desc: 'نوت‌های گرم و طبیعی برگ‌های طلایی و اصیل' },
        { value: 'earthy', label: 'طعم خاکی، اصیل و کلاسیک', desc: 'حس کلاسیک و پرمایه توتون‌های سنتی و آمریکایی یا اروپایی' },
        { value: 'smoky', label: 'عطر عمیق، مالت و دودی یا کوبایی', desc: 'رایحه غنی و خاص مالت، کوبا یا ترکیبات پرمایه' },
      ],
    },
  ];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));

  function recommend(answers) {
    let id = 'n07';
    if (answers.method === 'pipe') id = 'n02';
    else if ((answers.method === 'cigarette' || answers.method === 'both') && answers.strengthPref === 'mild') id = 't03';
    else if ((answers.method === 'cigarette' || answers.method === 'both') && (answers.flavorPref === 'earthy' || answers.strengthPref === 'strong')) id = 't02';
    return PRODUCTS.find((product) => product.id === id) || null;
  }

  function optionLabel(stepIndex, value) {
    const option = steps[stepIndex].options.find((item) => item.value === value);
    return option ? option.label : '';
  }

  class TasteAdvisor {
    constructor(host = null, inline = false) {
      this.host = host;
      this.inline = inline;
      this.state = initialState();
      this.root = null;
      this.lastFocus = null;
      this.previousOverflow = '';
      this.handleClick = this.handleClick.bind(this);
      this.handleKeydown = this.handleKeydown.bind(this);
    }

    mount() {
      if (this.inline) {
        this.root = this.host;
        this.root.classList.add('taste-advisor-inline');
        this.root.innerHTML = '<section class="taste-advisor-dialog" role="region" aria-labelledby="tasteAdvisorInlineTitle"></section>';
      } else {
        this.root = document.createElement('div');
        this.root.id = 'tasteAdvisorModal';
        this.root.className = 'taste-advisor-modal';
        this.root.innerHTML = '<div class="taste-advisor-backdrop" data-action="close"></div><section class="taste-advisor-dialog" role="dialog" aria-modal="true" aria-labelledby="tasteAdvisorTitle"></section>';
        document.body.appendChild(this.root);
        this.root.addEventListener('keydown', this.handleKeydown);
      }
      this.root.addEventListener('click', this.handleClick);
      this.render();
    }

    open() {
      if (this.inline) return;
      if (!this.root) this.mount();
      this.lastFocus = document.activeElement;
      this.previousOverflow = document.body.style.overflow;
      this.render();
      this.root.classList.add('open');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => this.root.querySelector('[data-action="close"]')?.focus());
    }

    close() {
      if (this.inline || !this.root) return;
      this.root.classList.remove('open');
      document.body.style.overflow = this.previousOverflow;
      if (this.lastFocus && typeof this.lastFocus.focus === 'function') this.lastFocus.focus();
    }

    selectedSummary() {
      return [optionLabel(0, this.state.method), optionLabel(1, this.state.strengthPref), optionLabel(2, this.state.flavorPref)];
    }

    render() {
      if (!this.root) return;
      const dialog = this.root.querySelector('.taste-advisor-dialog');
      const titleId = this.inline ? 'tasteAdvisorInlineTitle' : 'tasteAdvisorTitle';
      const closeButton = this.inline ? '' : '<button class="taste-advisor-close" type="button" data-action="close" aria-label="بستن مشاور">×</button>';
      if (this.state.step === 4) {
        const product = recommend(this.state);
        if (!product) {
          dialog.innerHTML = `${closeButton}<div class="taste-advisor-result"><h2 id="${titleId}">محصول پیشنهادی پیدا نشد</h2><p>لطفاً برای مشاوره با مهرشاد آزادی در واتساپ پیام بدهید.</p><button class="btn btn-ghost" data-action="restart">آزمون دوباره</button></div>`;
          return;
        }
        const price = priceFor(product, product.kiloPrice ? 100 : null);
        const selections = this.selectedSummary();
        const description = `برای ${selections[0]} با ذائقهٔ ${selections[1]} و علاقه به ${selections[2]}، این انتخاب با مشخصات «${product.strength || product.aroma || 'متعادل و اصیل'}» پیشنهاد می‌شود.`;
        const message = `سلام مهرشاد جان، از مشاور انتخاب ذائقه سایت Mr.OrgaNico استفاده کردم.\nابزار: ${selections[0]}\nگیرایی: ${selections[1]}\nنوت طعمی: ${selections[2]}\nمحصول پیشنهادی: ${product.name}\nقیمت ۱۰۰ گرم: ${PRICE_FMT(price)} تومان\nبرای مشاوره راهنمایی‌ام کنید.`;
        dialog.innerHTML = `
          ${closeButton}
          <div class="taste-advisor-result">
            <div class="taste-result-check" aria-hidden="true">✓</div>
            <span class="kicker">پیشنهاد اختصاصی شما</span>
            <h2 id="${titleId}">این توتون با ذائقه‌ات هماهنگ‌تر است</h2>
            <div class="taste-result-card">
              <img src="${esc(product.img)}" alt="${esc(product.name)}">
              <div>
                <span class="taste-result-category">${esc(CATEGORIES[product.cat]?.name || 'توتون ارگانیک')}</span>
                <h3>${esc(product.name)}</h3>
                <strong>${PRICE_FMT(price)} <small>تومان / ۱۰۰ گرم</small></strong>
              </div>
            </div>
            <p>${esc(description)}</p>
            <div class="taste-selection-summary">${selections.map((item) => `<span>${esc(item)}</span>`).join('')}</div>
            <div class="taste-result-actions">
              <button class="btn btn-gold" type="button" data-action="add" data-product="${esc(product.id)}">مشاهده و افزودن به سبد خرید</button>
              <a class="btn btn-green" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">مشاوره در واتساپ با مهرشاد آزادی</a>
              <button class="btn btn-ghost" type="button" data-action="restart">آزمون دوباره</button>
            </div>
          </div>`;
        return;
      }

      const step = steps[this.state.step - 1];
      const selected = this.state[step.key];
      dialog.innerHTML = `
        ${closeButton}
        <div class="taste-advisor-head">
          <span class="kicker">مشاور هوشمند انتخاب ذائقه</span>
          <h2 id="${titleId}">${step.title}</h2>
          <div class="taste-progress" aria-label="مرحله ${this.state.step} از ۳">
            <span>مرحله ${this.state.step.toLocaleString('fa-IR')} از ۳</span>
            <div>${[1, 2, 3].map((number) => `<i class="${number <= this.state.step ? 'on' : ''}"></i>`).join('')}</div>
          </div>
        </div>
        <div class="taste-options">
          ${step.options.map((option) => `
            <button class="taste-option ${selected === option.value ? 'selected' : ''}" type="button" data-option="${step.key}" data-value="${option.value}" aria-pressed="${selected === option.value}">
              <span class="taste-option-mark" aria-hidden="true">${selected === option.value ? '✓' : ''}</span>
              <span><b>${option.label}</b><small>${option.desc}</small></span>
            </button>`).join('')}
        </div>
        <div class="taste-advisor-nav">
          ${this.state.step > 1 ? '<button class="btn btn-ghost" type="button" data-action="back">مرحله قبل</button>' : '<span></span>'}
          <button class="btn btn-gold" type="button" data-action="next" ${selected ? '' : 'disabled'}>${this.state.step === 3 ? 'مشاهده پیشنهاد' : 'مرحله بعد'}</button>
        </div>`;
    }

    handleClick(event) {
      const actionButton = event.target.closest('[data-action]');
      const option = event.target.closest('[data-option]');
      if (option && this.root.contains(option)) {
        this.state[option.dataset.option] = option.dataset.value;
        this.render();
        this.root.querySelector(`[data-option="${option.dataset.option}"][data-value="${option.dataset.value}"]`)?.focus();
        return;
      }
      if (!actionButton || !this.root.contains(actionButton)) return;
      const action = actionButton.dataset.action;
      if (action === 'close') this.close();
      if (action === 'next' && !actionButton.disabled) { this.state.step = Math.min(4, this.state.step + 1); this.render(); }
      if (action === 'back') { this.state.step = Math.max(1, this.state.step - 1); this.render(); }
      if (action === 'restart') { this.state = initialState(); this.render(); }
      if (action === 'add') {
        const product = PRODUCTS.find((item) => item.id === actionButton.dataset.product);
        if (product) Cart.add(product.id, 1, product.kiloPrice ? 100 : null);
        if (!this.inline) this.close();
      }
    }

    handleKeydown(event) {
      if (event.key === 'Escape') { event.preventDefault(); this.close(); return; }
      if (event.key !== 'Tab') return;
      const focusable = [...this.root.querySelectorAll('button:not([disabled]), a[href], input, select, textarea')].filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }

  const modalAdvisor = new TasteAdvisor();
  document.querySelectorAll('[data-taste-advisor-open]').forEach((button) => button.addEventListener('click', () => modalAdvisor.open()));
  document.querySelectorAll('[data-taste-advisor-inline]').forEach((host) => new TasteAdvisor(host, true).mount());
  window.MOTasteAdvisor = Object.freeze({ recommend, open: () => modalAdvisor.open(), close: () => modalAdvisor.close() });
})();

/* Mr.OrgaNico — استودیو ساخت بلند اختصاصی با جمع ثابت ۱۰۰٪ */
(function () {
  'use strict';

  const LEAVES = ['virginia', 'burley', 'oriental', 'latakia'];
  const LEAF_LABELS = { virginia: 'ویرجینیا', burley: 'بارلی', oriental: 'اورینتال', latakia: 'لاتاکیا' };
  const CUT_LABELS = {
    'fine-ribbon': 'روبانی ظریف',
    'medium-ribbon': 'روبانی متوسط',
    flake: 'فلیک فشرده',
    coarse: 'برش درشت',
  };
  const WEIGHTS = {
    50: { label: '۵۰ گرم', multiplier: 1, discount: 'بدون تخفیف وزنی' },
    100: { label: '۱۰۰ گرم', multiplier: 1.9, discount: '۵٪ تخفیف' },
    250: { label: '۲۵۰ گرم', multiplier: 4.5, discount: '۱۰٪ تخفیف' },
    500: { label: '۵۰۰ گرم', multiplier: 8.5, discount: '۱۵٪ تخفیف' },
  };
  const PRESETS = {
    daily: { name: 'بِلِند نرم روزانه', values: [75, 20, 5, 0] },
    classic: { name: 'بِلِند کلاسیک سنگین', values: [40, 45, 10, 5] },
    english: { name: 'بِلِند اینگلیش پیپ', values: [50, 15, 15, 20] },
  };
  const fa = (value) => Number(value || 0).toLocaleString('fa-IR');
  let percentages = [...PRESETS.daily.values];

  function redistribute(values, changedIndex, requestedValue) {
    const result = values.slice(0, 4).map((value) => Math.min(100, Math.max(0, Math.round(Number(value) || 0))));
    const selected = Math.min(100, Math.max(0, Math.round(Number(requestedValue) || 0)));
    const others = [0, 1, 2, 3].filter((index) => index !== changedIndex);
    const remaining = 100 - selected;
    const oldTotal = others.reduce((sum, index) => sum + result[index], 0);
    result[changedIndex] = selected;

    if (remaining === 0) {
      others.forEach((index) => { result[index] = 0; });
      return result;
    }
    if (oldTotal === 0) {
      const base = Math.floor(remaining / others.length);
      let remainder = remaining - base * others.length;
      others.forEach((index) => {
        result[index] = base + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
      });
      return result;
    }

    const raw = others.map((index) => ({ index, exact: result[index] / oldTotal * remaining }));
    raw.forEach((item) => { result[item.index] = Math.floor(item.exact); });
    let remainder = remaining - raw.reduce((sum, item) => sum + result[item.index], 0);
    raw.sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || a.index - b.index);
    for (let index = 0; index < remainder; index += 1) result[raw[index % raw.length].index] += 1;
    return result;
  }

  function calculateIntensity(values) {
    const [virginia, burley, oriental, latakia] = values;
    return Math.max(1, Math.min(5, Math.round((virginia * 2 + burley * 4 + oriental * 2 + latakia * 4.5) / 100)));
  }

  function calculatePrice(values, weight) {
    const [, burley, oriental, latakia] = values;
    const base50 = 450000 + Math.round(burley * 2000 + latakia * 3500 + oriental * 1500);
    const selectedWeight = WEIGHTS[weight] || WEIGHTS[50];
    return Math.round(base50 * selectedWeight.multiplier);
  }

  function intensityLabel(intensity) {
    if (intensity <= 2) return 'ملایم و نرم';
    if (intensity === 3) return 'متوسط اصیل';
    return 'پرگیرایی و سنگین';
  }

  function currentBlend() {
    const name = document.getElementById('blendName').value.trim() || 'بِلِند اختصاصی Mr.OrgaNico';
    const requestedCut = document.getElementById('blendCut').value;
    const cut = CUT_LABELS[requestedCut] ? requestedCut : 'fine-ribbon';
    const requestedWeight = Number(document.getElementById('blendWeight').value);
    const weight = WEIGHTS[requestedWeight] ? requestedWeight : 50;
    const intensity = calculateIntensity(percentages);
    const leaves = Object.fromEntries(LEAVES.map((key, index) => [key, percentages[index]]));
    return {
      name,
      leaves,
      virginia: percentages[0],
      burley: percentages[1],
      oriental: percentages[2],
      latakia: percentages[3],
      cut,
      cutLabel: CUT_LABELS[cut],
      weight,
      weightLabel: WEIGHTS[weight].label,
      weightMultiplier: WEIGHTS[weight].multiplier,
      intensity,
      intensityLabel: intensityLabel(intensity),
      price: calculatePrice(percentages, weight),
      note: document.getElementById('blendNote').value.trim(),
    };
  }

  function formulaText(blend) {
    return [
      `نام ترکیب: ${blend.name}`,
      `ویرجینیا: ${fa(blend.virginia)}٪`,
      `بارلی: ${fa(blend.burley)}٪`,
      `اورینتال: ${fa(blend.oriental)}٪`,
      `لاتاکیا: ${fa(blend.latakia)}٪`,
      `درجه گیرایی: ${fa(blend.intensity)} از ۵ — ${blend.intensityLabel}`,
      `نوع برش: ${blend.cutLabel}`,
      `وزن: ${blend.weightLabel}`,
      `قیمت: ${fa(blend.price)} تومان`,
      blend.note ? `یادداشت برای مهرشاد آزادی: ${blend.note}` : '',
    ].filter(Boolean).join('\n');
  }

  function syncControls() {
    LEAVES.forEach((key, index) => {
      document.getElementById(`blend${key[0].toUpperCase()}${key.slice(1)}`).value = percentages[index];
      document.getElementById(`blend${key[0].toUpperCase()}${key.slice(1)}Value`).textContent = `${fa(percentages[index])}٪`;
    });
  }

  function renderPreview() {
    const blend = currentBlend();
    document.getElementById('blendPreviewName').textContent = blend.name;
    document.getElementById('blendPreviewIntensity').textContent = `${fa(blend.intensity)} از ۵ — ${blend.intensityLabel}`;
    document.getElementById('blendPreviewCut').textContent = blend.cutLabel;
    document.getElementById('blendPreviewWeight').textContent = `${blend.weightLabel} (${WEIGHTS[blend.weight].discount})`;
    document.getElementById('blendPreviewPrice').textContent = `${fa(blend.price)} تومان`;
    LEAVES.forEach((key) => {
      document.getElementById(`blendPreview${key[0].toUpperCase()}${key.slice(1)}`).textContent = `${fa(blend[key])}٪`;
    });
    const message = `سلام مهرشاد جان، از استودیو ساخت بلند سایت Mr.OrgaNico یک ترکیب اختصاصی آماده کردم.\n${formulaText(blend)}\nنشان: بدون افزودنی و مواد شیمیایی\nلطفاً برای ثبت سفارش راهنمایی‌ام کنید.`;
    document.getElementById('blendWhatsApp').href = `https://wa.me/989109204131?text=${encodeURIComponent(message)}`;
    return blend;
  }

  function clearPresetSelection() {
    document.querySelectorAll('[data-blend-preset]').forEach((button) => {
      button.classList.remove('on');
      button.setAttribute('aria-pressed', 'false');
    });
  }

  document.querySelectorAll('[data-blend-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const preset = PRESETS[button.dataset.blendPreset];
      percentages = [...preset.values];
      document.getElementById('blendName').value = preset.name;
      clearPresetSelection();
      button.classList.add('on');
      button.setAttribute('aria-pressed', 'true');
      syncControls();
      renderPreview();
    });
  });

  LEAVES.forEach((key, index) => {
    const id = `blend${key[0].toUpperCase()}${key.slice(1)}`;
    document.getElementById(id).addEventListener('input', (event) => {
      percentages = redistribute(percentages, index, event.target.value);
      clearPresetSelection();
      syncControls();
      renderPreview();
    });
  });

  ['blendName', 'blendCut', 'blendWeight', 'blendNote'].forEach((id) => {
    const element = document.getElementById(id);
    element.addEventListener(element.tagName === 'SELECT' ? 'change' : 'input', renderPreview);
  });

  document.getElementById('blendAdd').addEventListener('click', () => {
    const blend = renderPreview();
    Cart.addBlend(blend);
    const button = document.getElementById('blendAdd');
    const original = button.textContent;
    button.textContent = 'به سبد اضافه شد ✓';
    button.disabled = true;
    setTimeout(() => { button.textContent = original; button.disabled = false; }, 1400);
  });

  syncControls();
  renderPreview();
  window.MOBlendStudio = Object.freeze({
    redistribute,
    calculateIntensity,
    calculatePrice,
    currentBlend,
    formulaText,
    leafLabels: LEAF_LABELS,
  });
})();

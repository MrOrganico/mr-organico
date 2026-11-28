// Run from the repository root after editing the catalog or the product template.
const fs = require('node:fs');
const { PRODUCTS, CATEGORIES, W_LABEL, hasWeights, priceFor, productUrl } = require('../js/products.js');

const site = 'https://organico.cam/';
const template = fs.readFileSync('product.html', 'utf8');
const escape = text => String(text).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const json = value => JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
const links = [];
const sitemap = [];
const entries = [];
for (const product of PRODUCTS) {
  const { id, name, desc, img, cat } = product;
  if (!/^[a-z][0-9]+$/.test(id) || entries.some(e => e.url === site + productUrl(id))) throw Error('Invalid or duplicate SKU');
  if (!img.startsWith('assets/images/') || !fs.existsSync(img)) throw Error('Missing local image for ' + id);
  const page = productUrl(id);
  const url = site + page;
  const title = name + ' | Mr Organico';
  const price = priceFor(product, 100);
  const unit = hasWeights(product) ? W_LABEL[100] : product.unit;
  const availability = product.stock === false ? 'OutOfStock' : 'InStock';
  const label = product.stock === false ? 'ناموجود' : price
    ? price.toLocaleString('fa-IR') + ' تومان' + (unit ? ' — ' + unit : '') : 'تماس برای قیمت';
  const schema = {
    '@context': 'https://schema.org', '@type': 'Product', name, description: desc,
    sku: id, url, image: site + img, category: CATEGORIES[cat].name,
    brand: { '@type': 'Brand', name: 'Mr Organico' },
    offers: price ? { '@type': 'Offer', url, priceCurrency: 'IRR', price: price * 10,
      name: unit, availability: 'https://schema.org/' + availability } : undefined
  };
  const breadcrumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['خانه', site], [CATEGORIES[cat].name, site + 'products.html?cat=' + cat], [name, url]]
      .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item }))
  };
  const meta = {
    description: desc, 'og:title': title, 'og:description': desc, 'og:url': url,
    'og:image': site + img, 'og:image:alt': name, 'twitter:title': title,
    'twitter:description': desc, 'twitter:image': site + img, robots: 'index, follow, max-image-preview:large'
  };
  const summary = `<div id="pdBox"><a href="products.html">فروشگاه</a>
    <h1>${escape(name)}</h1><img src="${escape(img)}" alt="${escape(name)}" width="320">
    <p>${escape(desc)}</p><p>${escape(label)}</p></div>`;
  const html = template
    .replace('<body>', `<body data-product="${id}">`)
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replaceAll(site + 'product.html', url)
    .replace(/<meta property="og:image:(?:width|height)"[^>]*>\n/g, '')
    .replace(/<meta (name|property)="([^"]+)" content="[^"]*">/g,
      (tag, attr, key) => Object.hasOwn(meta, key) ? `<meta ${attr}="${key}" content="${escape(meta[key])}">` : tag)
    .replace('</head>', () => `<script type="application/ld+json">${json(schema)}</script>
<script type="application/ld+json">${json(breadcrumbs)}</script>\n</head>`)
    .replace('<div id="pdBox"></div>', () => summary);
  fs.writeFileSync(page, html);
  links.push(`<a class="p-name" href="${page}">${escape(name)}</a>`);
  sitemap.push(`  <url><loc>${url}</loc></url>`);
  entries.push({ '@type': 'ListItem', position: entries.length + 1, name, url });
}
const catalog = fs.readFileSync('products.html', 'utf8')
  .replace(/<!-- catalog-links -->[\s\S]*?<!-- \/catalog-links -->/, () =>
    '<!-- catalog-links -->\n' + links.join('\n') + '\n<!-- /catalog-links -->')
  .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, body) => {
    const data = JSON.parse(body);
    data.mainEntity.itemListElement = entries;
    data.mainEntity.numberOfItems = entries.length;
    return '<script type="application/ld+json">\n' + json(data) + '\n</script>';
  });
fs.writeFileSync('products.html', catalog);
fs.writeFileSync('sitemap.xml', fs.readFileSync('sitemap.xml', 'utf8')
  .replace(/<!-- product-urls -->[\s\S]*?<!-- \/product-urls -->/,
    '<!-- product-urls -->\n' + sitemap.join('\n') + '\n  <!-- /product-urls -->'));
for (const file of fs.readdirSync('.')) {
  if (/^product-[a-z]\d+\.html$/.test(file) && !entries.some(e => e.url === site + file)) fs.unlinkSync(file);
}

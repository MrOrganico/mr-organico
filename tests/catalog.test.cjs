const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { PRODUCTS, productUrl, priceFor } = require('../js/products');
test('published catalog has reachable local images, links and matching IRR offers', () => {
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  const catalog = fs.readFileSync('products.html', 'utf8');
  for (const p of PRODUCTS) {
    const path = productUrl(p.id), url = 'https://organico.cam/' + path;
    assert.ok(fs.existsSync(p.img));
    assert.ok(catalog.includes('href="' + path + '"'));
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'));
    const html = fs.readFileSync(path, 'utf8');
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    assert.ok(html.includes('property="og:image" content="https://organico.cam/' + p.img + '"'));
    assert.ok(html.includes('data-product="' + p.id + '"'));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema.name, p.name);
    assert.equal(schema.sku, p.id);
    if (priceFor(p, 100)) {
      assert.equal(schema.offers.priceCurrency, 'IRR');
      assert.equal(schema.offers.price, priceFor(p, 100) * 10);
      assert.equal(schema.offers.availability, 'https://schema.org/' + (p.stock === false ? 'OutOfStock' : 'InStock'));
    } else assert.equal(schema.offers, undefined);
  }
  assert.equal(productUrl('local-custom'), 'product.html?id=local-custom');
});

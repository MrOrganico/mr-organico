require('./products.cjs');
require('./articles.cjs');
const fs = require('node:fs');
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
const files = fs.readdirSync('.').filter(name => name.endsWith('.html'));
for (const name of [...files, 'robots.txt', 'sitemap.xml', 'assets', 'css', 'js', 'fonts']) {
  fs.cpSync(name, 'dist/' + name, { recursive: true });
}

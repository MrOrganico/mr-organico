const fs = require('node:fs');
const { ARTICLES, articleUrl } = require('../js/articles.js');
const { PRODUCTS, productUrl, CATEGORIES } = require('../js/products.js');
const { renderHead, escape, json } = require('./page-head.cjs');
const site = 'https://organico.cam/';

function articleBody(a) {
  const rel = ARTICLES
    .filter(x => x.id !== a.id)
    .map(x => ({ x, score: (x.tags || []).filter(t => (a.tags || []).includes(t)).length + (x.cat === a.cat ? 1.5 : 0) }))
    .sort((p, q) => q.score - p.score)
    .slice(0, 3)
    .map(r => r.x);

  /* لینک مستقیم محصولات فروشگاه: توتون، پیپ، ادوات */
  const _pickT = PRODUCTS.find(x => x.cat === 'tobacco');
  const _pickP = PRODUCTS.find(x => x.cat === 'accessory' && x.sub === 'pipe') || PRODUCTS.find(x => x.cat === 'accessory');
  const _pickA = PRODUCTS.find(x => x.cat === 'tube');
  const shopPicks = [_pickT, _pickP, _pickA].filter(Boolean);
  return `
    <nav class="article-crumbs crumbs" aria-label="مسیر ناوبری">
      <a href="index.html">خانه</a><span>/</span>
      <a href="blog.html">مجله تخصصی</a><span>/</span>
      <b>${a.cat}</b>
    </nav>
    <div class="article-hero"><img src="${a.img}" alt="${a.title}" loading="eager" style="width:100%;aspect-ratio:16/7.5;object-fit:cover"></div>
    <span class="p-cat">${a.cat}</span>
    <h1>${a.title}</h1>
    ${a.enTitle ? `<p class="article-en" lang="en" dir="ltr">${a.enTitle}</p>` : ''}
    <div class="article-meta">
      <span>🗓️ ${a.date}</span>
      <span>⏱️ ${a.read} مطالعه</span>
      <span>✍️ تحریریه Mr Organico</span>
      ${a.enTitle ? '<span>فارسی + English</span>' : ''}
    </div>
    <div class="article-body">${a.body}</div>
    <div style="margin-top:40px;padding:26px;background:var(--surface);border:1px solid var(--line);border-radius:16px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
      <b>تجربه خلوص واقعی را شروع کنید 🌿</b>
      <a class="btn btn-gold" href="products.html">مشاهده محصولات</a>
    </div>
    <section class="related-posts" aria-label="محصولات فروشگاه">
      <h2 class="related-h">محصولات پیشنهادی فروشگاه</h2>
      <div class="related-grid">
        ${shopPicks.map(x => `
          <a class="related-card" href="${productUrl(x.id)}" rel="noopener">
            <span class="related-thumb"><img src="${x.img || 'assets/images/og-image.jpg'}" alt="${x.name} - ${(CATEGORIES[x.cat] || {}).name || 'محصول'} مستر ارگانیکو" loading="lazy"></span>
            <span class="related-body">
              <b>${x.name}</b>
              <em>${(CATEGORIES[x.cat] || {}).name || ''}</em>
            </span>
          </a>`).join('')}
      </div>
    </section>
    ${rel.length ? `
    <section class="related-posts" aria-label="مقاله‌های مرتبط">
      <h2 class="related-h">مقاله‌های مرتبط</h2>
      <div class="related-grid">
        ${rel.map(r => `
          <a class="related-card" href="${articleUrl(r.id)}" rel="noopener">
            <span class="related-thumb"><img src="${r.img}" alt="${r.title}" loading="lazy"></span>
            <span class="related-body">
              <b>${r.title}</b>
              <em>${r.date} · ${r.read}</em>
            </span>
          </a>`).join('')}
      </div>
      <div class="related-tags">${(a.tags || []).map(t => `<a href="blog.html?tag=${encodeURIComponent(t)}">#${t}</a>`).join('')}</div>
      <a class="btn btn-ghost" href="blog.html" style="margin-top:18px">همه مقالات مجله</a>
    </section>` : ''}`;
}
const template = fs.readFileSync('article.html', 'utf8');
const entries = [];
const links = [];
const urls = [];
const pages = new Set();
for (const a of ARTICLES) {
  const page = articleUrl(a.id), url = site + page;
  if (!/^[a-z0-9-]+$/.test(a.id) || pages.has(page)) throw Error('Invalid or duplicate article ID');
  pages.add(page);
  const title = a.title + ' | مستر ارگانیکو';
  const meta = {
    description: a.excerpt, 'og:title': title, 'og:description': a.excerpt, 'og:url': url,
    'og:image': site + a.img, 'og:image:alt': a.title, 'twitter:title': title,
    'twitter:description': a.excerpt, 'twitter:image': site + a.img,
    robots: 'index, follow, max-image-preview:large'
  };
  const author = { '@type': 'Organization', name: 'تحریریه مستر ارگانیکو', url: site };
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title,
    description: a.excerpt, datePublished: a.published, image: site + a.img, inLanguage: 'fa',
    articleSection: a.cat, author, url, mainEntityOfPage: url, isPartOf: site + 'blog.html'
  };
  const html = renderHead(template, site + 'article.html', url, title, meta)
    .replace('<body>', () => '<body data-article="' + a.id + '">')
    .replace(/<div id="articleBox">.*?<\/div>/, () => '<div id="articleBox">' + articleBody(a) + '</div>')
    .replace('</head>', () => '<script type="application/ld+json">' + json(schema) + '</script>\n</head>');
  fs.writeFileSync(page, html.replace(/[ \t]+$/gm, ''));
  links.push('<a href="' + page + '">' + escape(a.title) + '</a>');
  urls.push('<url><loc>' + url + '</loc></url>');
  entries.push({ '@type': 'BlogPosting', headline: a.title, url, image: site + a.img, datePublished: a.published, author });
}
for (const file of fs.readdirSync('.')) {
  if (/^article-[a-z0-9-]+\.html$/.test(file) && !pages.has(file)) fs.unlinkSync(file);
}
const blogSchema = { '@context': 'https://schema.org', '@type': 'Blog',
  name: 'مجله مستر ارگانیکو', url: site + 'blog.html', blogPost: entries };
const blog = fs.readFileSync('blog.html', 'utf8')
  .replace(/<!-- article-index -->[\s\S]*?<!-- \/article-index -->/, () =>
    '<!-- article-index -->\n' + links.join('\n') + '\n<!-- /article-index -->')
  .replace(/<!-- blog-schema -->[\s\S]*?<!-- \/blog-schema -->/, () =>
    '<!-- blog-schema -->\n<script type="application/ld+json">' + json(blogSchema) + '</script>\n<!-- /blog-schema -->');
fs.writeFileSync('blog.html', blog);
fs.writeFileSync('sitemap.xml', fs.readFileSync('sitemap.xml', 'utf8')
  .replace(/<!-- article-urls -->[\s\S]*?<!-- \/article-urls -->/,
    '<!-- article-urls -->\n  ' + urls.join('\n  ') + '\n  <!-- /article-urls -->'));

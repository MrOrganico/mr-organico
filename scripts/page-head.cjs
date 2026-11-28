const escape = text => String(text).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const json = value => JSON.stringify(value, null, 2).replace(/</g, '\\u003c');

function renderHead(template, templateUrl, url, title, meta) {
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replaceAll(templateUrl, url)
    .replace(/<meta property="og:image:(?:width|height)"[^>]*>\n/g, '')
    .replace(/<meta (name|property)="([^"]+)" content="[^"]*">/g,
      (tag, attr, key) => Object.hasOwn(meta, key) ? `<meta ${attr}="${key}" content="${escape(meta[key])}">` : tag);
}
module.exports = { renderHead, escape, json };

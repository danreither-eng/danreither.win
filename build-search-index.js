// Run with Node after changing site content to refresh the client-side search index.
const fs = require('fs');
const path = require('path');

const entities = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '-', mdash: '-', middot: ' ', rarr: ' ', rsquo: "'", lsquo: "'",
  ldquo: '"', rdquo: '"', hellip: '...', copy: ' '
};
function text(html) {
  return html
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<details id="prep-item-photo-credits">[\s\S]*?<\/details>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity[0] === '#') {
        const n = entity[1].toLowerCase() === 'x'
          ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
        return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
      }
      return entities[entity.toLowerCase()] || ' ';
    })
    .replace(/\s+/g, ' ').trim();
}

const root = __dirname;
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html') && name !== '404.html').sort().map(name => {
  const html = fs.readFileSync(path.join(root, name), 'utf8');
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!title || !main) throw new Error(`Missing title or main content in ${name}`);
  return { url: name, title: text(title[1]), text: text(main[1]) };
});
if (!pages.length || pages.some(page => !page.title || !page.text)) {
  throw new Error('Search index has empty pages');
}
fs.writeFileSync(path.join(root, 'site-search-index.json'), JSON.stringify(pages));
console.log(`Indexed ${pages.length} pages.`);

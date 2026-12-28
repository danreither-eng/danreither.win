// Run with Node after adding or removing a page to refresh sitemap.xml.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const site = 'https://danreither.win/';
const pages = fs.readdirSync(root)
  .filter(name => name.endsWith('.html') && name !== '404.html')
  .sort((a, b) => Number(b === 'index.html') - Number(a === 'index.html') || (a < b ? -1 : 1));
const urls = pages.map(name => `  <url><loc>${site}${name === 'index.html' ? '' : name}</loc></url>`);
fs.writeFileSync(path.join(root, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls, '</urlset>', ''
].join('\n'));
console.log(`Listed ${pages.length} pages.`);

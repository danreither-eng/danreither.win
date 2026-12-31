const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { load, render, tagPage, DISCLOSURE } = require('./build-my-picks.js');

const data = load();
const allItems = data.categories.flatMap(c => c.items);

test('my-picks.html is up to date with my-picks.json', () => {
  assert.equal(fs.readFileSync('my-picks.html', 'utf8'), render(data), 'Run node build-my-picks.js');
});

test('every Amazon product on the tagged pages is also on My Picks', () => {
  const asins = new Set(allItems.flatMap(i => i.products.map(p => p.asin)).filter(Boolean));
  for (const page of data.taggedPages) {
    for (const [, asin] of fs.readFileSync(page, 'utf8').matchAll(/https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})/g)) {
      assert.ok(asins.has(asin), `${page}: ${asin} is missing from my-picks.json`);
    }
  }
});

test('with a tracking ID, the disclosure comes before any product link', () => {
  const html = render({ ...data, trackingId: 'example-20' });
  const firstLink = html.indexOf('https://www.amazon.com/dp/');
  assert.ok(html.indexOf(DISCLOSURE) > 0 && firstLink > html.indexOf(DISCLOSURE));
  assert.match(html, /href="https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\/\?tag=example-20" target="_blank" rel="sponsored noopener">[^<]+ \(paid link\)<\/a>/);
  assert.doesNotMatch(html, /\$\d/, 'The page must not show prices');
  assert.doesNotMatch(html, /Suggested pick|From your Amazon orders|Preview only|Note:/);
  for (const item of allItems) assert.equal(html.includes(`<h3>${item.name.replace(/&/g, '&amp;')}</h3>`), item.status === 'live', item.name);
});

test('tagging another page adds the tag, label and disclosure once', () => {
  const page = '<p class="hero-sub">Intro.</p><a href="https://www.amazon.com/dp/B000000000" target="_blank" rel="noopener noreferrer">Thing</a>';
  const once = tagPage(page, 'example-20');
  assert.equal(tagPage(once, 'example-20'), once);
  assert.match(once, /dp\/B000000000\/\?tag=example-20" target="_blank" rel="sponsored noopener">Thing \(paid link\)<\/a>/);
  assert.ok(once.indexOf(DISCLOSURE) < once.indexOf('amazon.com/dp'));
  assert.equal(tagPage(page, ''), page);
});

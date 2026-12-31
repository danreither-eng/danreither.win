const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { load, render, tagPage, amazonHref, shortLinks, sitePages, DISCLOSURE } = require('./build-my-picks.js');

const data = load();
const allItems = data.categories.flatMap(c => c.items);

test('my-picks.html is up to date with my-picks.json', () => {
  assert.equal(fs.readFileSync('my-picks.html', 'utf8'), render(data), 'Run node build-my-picks.js');
});

test('every Amazon product elsewhere on the site is also on My Picks', () => {
  const asins = new Set(allItems.flatMap(i => i.products.map(p => p.asin)).filter(Boolean));
  for (const page of sitePages()) {
    for (const [, href] of fs.readFileSync(page, 'utf8').matchAll(/href="(https?:\/\/[^"]+)"/g)) {
      const tagged = amazonHref(href, 'example-20');
      const asin = tagged && tagged.match(/\/dp\/([A-Z0-9]{10})\//);
      if (asin) assert.ok(asins.has(asin[1]), `${page}: ${asin[1]} is missing from my-picks.json`);
    }
  }
});

test('with a tracking ID, every Amazon link on the site is tagged, labeled and disclosed', () => {
  for (const page of sitePages()) {
    const html = tagPage(fs.readFileSync(page, 'utf8'), 'example-20');
    assert.deepEqual(shortLinks(html), [], `${page} uses an Amazon short link; use the full amazon.com address`);
    const links = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter(m => amazonHref(m[1], 'x-20'));
    for (const [tag, href, label] of links) {
      assert.match(href, /[?&]tag=example-20(&|$)/, `${page}: ${href}`);
      assert.match(tag, /rel="sponsored noopener"/, `${page}: ${href}`);
      assert.match(label, /\(paid link\)$/, `${page}: ${href}`);
    }
    if (links.length) assert.ok(html.indexOf(DISCLOSURE) !== -1 && html.indexOf(DISCLOSURE) < html.indexOf(links[0][0]), `${page} needs the disclosure before its first Amazon link`);
  }
});

test('Amazon links are recognized by host, and AWS links are left alone', () => {
  assert.equal(amazonHref('https://www.amazon.com/Some-Thing/dp/B000000000/ref=x?th=1', 'a-20'), 'https://www.amazon.com/dp/B000000000/?tag=a-20');
  assert.equal(amazonHref('https://smile.amazon.com/gp/product/B000000000', 'a-20'), 'https://www.amazon.com/dp/B000000000/?tag=a-20');
  assert.equal(amazonHref('https://www.amazon.com/s?k=yubikey&tag=other-20', 'a-20'), 'https://www.amazon.com/s?k=yubikey&tag=a-20');
  assert.equal(amazonHref('https://aws.amazon.com/certification/', 'a-20'), null);
  assert.equal(amazonHref('https://www.amazon.com.evil.example/dp/B000000000', 'a-20'), null);
});

test('with a tracking ID, the disclosure comes before any product link', () => {
  const html = render({ ...data, trackingId: 'example-20' });
  const firstLink = html.indexOf('https://www.amazon.com/dp/');
  assert.ok(html.indexOf(DISCLOSURE) > 0 && firstLink > html.indexOf(DISCLOSURE));
  assert.match(html, /href="https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\/\?tag=example-20" target="_blank" rel="sponsored noopener">[^<]+ \(paid link\)<\/a>/);
  assert.doesNotMatch(html, /\$\d/, 'The page must not show prices');
  assert.doesNotMatch(html, /Suggested pick|From your Amazon orders|Preview only|Note:/);
  for (const item of allItems) assert.equal(html.includes(`<h3>${item.name.replace(/&/g, '&amp;')}</h3>`), item.status === 'live' && item.products.some(p => p.asin), item.name);
});

test('tagging another page adds the tag, label and disclosure once', () => {
  const page = '<p class="hero-sub">Intro.</p><a href="https://www.amazon.com/dp/B000000000" target="_blank" rel="noopener noreferrer">Thing</a>';
  const once = tagPage(page, 'example-20');
  assert.equal(tagPage(once, 'example-20'), once);
  assert.match(once, /dp\/B000000000\/\?tag=example-20" target="_blank" rel="sponsored noopener">Thing \(paid link\)<\/a>/);
  assert.ok(once.indexOf(DISCLOSURE) < once.indexOf('amazon.com/dp'));
  assert.equal(tagPage(page, ''), page);
});

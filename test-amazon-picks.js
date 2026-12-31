const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { load, render, DISCLOSURE } = require('./build-amazon-picks.js');

const data = load();

test('amazon-picks.html is up to date with amazon-picks.json', () => {
  assert.equal(fs.readFileSync('amazon-picks.html', 'utf8'), render(data), 'Run node build-amazon-picks.js');
});

test('the Amazon Associates disclosure appears before any product link', () => {
  const sample = render({ ...data, trackingId: 'example-20', categories: [{ id: 'sample', title: 'Sample', blurb: 'Sample.', items: [{ name: 'Sample', asin: 'B000000000', why: 'Sample.', status: 'live' }] }] });
  const disclosure = sample.indexOf(DISCLOSURE);
  const firstLink = sample.indexOf('https://www.amazon.com/dp/');
  assert.ok(disclosure > 0 && firstLink > disclosure);
  assert.match(sample, /href="https:\/\/www\.amazon\.com\/dp\/B000000000\/\?tag=example-20" target="_blank" rel="sponsored noopener">View on Amazon \(paid link\)/);
  assert.doesNotMatch(sample, /\$\d/, 'The page must not show prices');
});

test('the public page lists only live picks', () => {
  const html = render(data);
  for (const item of data.categories.flatMap(c => c.items)) {
    const shown = html.includes(item.why.replace(/&/g, '&amp;').replace(/'/g, '&#39;'));
    assert.equal(shown, item.status === 'live' && Boolean(item.asin) && Boolean(data.trackingId), item.name);
  }
  assert.doesNotMatch(html, /Suggested pick|Preview only|Note:/);
});

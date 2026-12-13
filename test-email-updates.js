const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('homepage prominently offers an honest manual email update request', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const section = html.match(/<section class="updates-signup"[\s\S]*?<\/section>/);
  assert.ok(section);
  assert.ok(html.indexOf(section[0]) < html.indexOf('<section class="update-radar"'));
  assert.match(section[0], /list is being set up/i);
  assert.match(section[0], /requests are handled manually/i);
  const href = section[0].match(/href="(mailto:[^"]+)"/);
  assert.ok(href);
  const mailto = new URL(href[1].replace(/&amp;/g, '&'));
  assert.equal(decodeURIComponent(mailto.pathname), 'DanReither@Gmail.com');
  assert.match(mailto.searchParams.get('subject'), /distribution list signup/i);
  const body = mailto.searchParams.get('body');
  assert.match(body, /sign me up/i);
  assert.match(body, /interests me most/i);
  assert.match(body, /would like to see added/i);
});

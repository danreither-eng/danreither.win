const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('homepage prominently offers an honest manual email update request', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const section = html.match(/<section class="updates-signup"[\s\S]*?<\/section>/);
  assert.ok(section);
  assert.ok(html.indexOf(section[0]) < html.indexOf('<section class="update-radar"'));
  assert.match(section[0], /email list is not active yet/i);
  assert.match(section[0], /does not subscribe you/i);
  assert.match(section[0], /href="mailto:DanReither%40Gmail\.com\?subject=/);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('pages and scripts contain no garbled (double-encoded) text', () => {
  for (const file of fs.readdirSync('.').filter(name => /\.(html|js|css)$/.test(name))) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /\u00c3[\u0080-\u00bf\u0192\u201a]|\u00e2\u20ac|\ufffd/, file);
  }
});

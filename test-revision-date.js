const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { applyDate, dayOf } = require('./update-revision-date');
const { isMeaningful } = require('./build-recent-updates');

test('updates both forms of the homepage revision date', () => {
  const html = applyDate(fs.readFileSync('index.html', 'utf8'), '2027-01-05');
  assert.match(html, /<time class="revision-date" datetime="2027-01-05"[^>]*>01\/05\/27<\/time>/);
});

test('uses the Eastern calendar day', () => {
  assert.equal(dayOf(new Date('2027-01-01T03:00:00Z')), '2026-12-31');
});

test('a date-only change is not reported as a homepage update', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.equal(isMeaningful('index.html', html, applyDate(html, '2031-02-03')), false);
});

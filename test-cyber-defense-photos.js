const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');

test('every cyber defense card has its own credited local photo', () => {
  const credits = JSON.parse(fs.readFileSync('img-cyber-defense/sources.json', 'utf8'));
  const files = new Set(credits.map(credit => credit.file));
  const hashes = new Set();
  let cards = 0;
  for (const page of ['digital-forensics', 'blue-team-field-guide', 'ransomware-readiness',
    'healthcare-cybersecurity', 'vulnerability-management', 'email-security']) {
    const html = fs.readFileSync(`${page}.html`, 'utf8');
    const count = (html.match(/class="card pathway-card/g) || []).length;
    const images = [...html.matchAll(/<img class="personal-card-photo" src="img-cyber-defense\/([^"]+)"/g)].map(match => match[1]);
    assert.equal(images.length, count, page);
    cards += count;
    for (const image of images) {
      assert.ok(files.has(image), image);
      hashes.add(crypto.createHash('sha256').update(fs.readFileSync(`img-cyber-defense/${image}`)).digest('hex'));
    }
  }
  assert.equal(hashes.size, cards);
  assert.equal(new Set(credits.map(credit => credit.source)).size, cards);
});

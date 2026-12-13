const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

test('More field guide cards use distinct, credited local photos', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const section = html.match(/<section id="new-guides"[\s\S]*?<\/section>/);
  assert.ok(section, 'More field guides section exists');

  const cards = [...section[0].matchAll(/<a class="card pathway-card"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(cards.length, 8);

  const sources = cards.map(([card]) => {
    const image = card.match(/<img class="guide-card-photo" src="([^"]+)" alt="([^"]+)"[^>]*>/);
    assert.ok(image, 'each guide card has a photo');
    assert.ok(image[2].trim(), 'each guide photo has descriptive alt text');
    assert.ok(fs.existsSync(image[1]), `missing local image ${image[1]}`);
    return image[1];
  });
  assert.equal(new Set(sources).size, cards.length, 'guide cards use different image files');

  const manifest = JSON.parse(fs.readFileSync('img-guide-cards/sources.json', 'utf8'));
  const credited = new Set(manifest.map(item => item.file));
  assert.ok(sources.every(source => credited.has(source)), 'every photo has a source record');

  const hashes = sources.map(source => crypto.createHash('sha256')
    .update(fs.readFileSync(source)).digest('hex'));
  assert.equal(new Set(hashes).size, cards.length, 'guide photos have different image content');

  const outsideSection = html.replace(section[0], '');
  const existingImages = [...outsideSection.matchAll(/\b(?:src|poster)=["']([^"']+)["']/g)]
    .map(match => match[1].split('?')[0])
    .filter(source => !/^https?:|^data:/.test(source) && fs.existsSync(source));
  const recent = JSON.parse(fs.readFileSync('recent-updates.json', 'utf8'));
  for (const update of recent.updates) if (update.image && fs.existsSync(update.image)) existingImages.push(update.image);
  const existingHashes = new Set(existingImages.map(source => crypto.createHash('sha256')
    .update(fs.readFileSync(source)).digest('hex')));
  assert.ok(hashes.every(hash => !existingHashes.has(hash)), 'guide photos are not reused elsewhere on the homepage');

  for (const item of manifest) {
    assert.match(item.source, /^https:\/\/(www\.)?(pexels\.com|flickr\.com)\//);
  }
});

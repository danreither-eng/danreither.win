const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');

test('every preparedness checklist item has a locally available decorative photograph', () => {
  const html = fs.readFileSync('emergency-preparedness.html', 'utf8');
  const sections = [...html.matchAll(/<section class="prep-unit[^>]*>[\s\S]*?<\/section>/g)];
  const items = sections.flatMap(section => [...section[0].matchAll(/<li><label><input type="checkbox">[\s\S]*?<\/label><\/li>/g)]);
  assert.ok(items.length >= 200);
  for (const [item] of items) {
    const image = item.match(/<img class="prep-item-photo" src="([^"]+)" alt=""[^>]*>/);
    assert.ok(image, item.slice(0, 180));
    assert.ok(fs.existsSync(image[1]), image[1]);
  }
  const allPhotos = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(allPhotos).size, allPhotos.length, 'every photo uses a distinct path');
  const hashes = allPhotos.map(file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
  assert.equal(new Set(hashes).size, hashes.length, 'every photo has distinct image content');
  const manifest = JSON.parse(fs.readFileSync('img-emergency-preparedness/unique-items/sources.json', 'utf8'));
  assert.equal(manifest.length, items.length);
  assert.equal(new Set(manifest.map(photo => photo.photoId)).size, manifest.length, 'each item uses a different original photograph');
  for (const photo of manifest) {
    assert.ok(allPhotos.includes(`img-emergency-preparedness/unique-items/${photo.file}`));
    assert.match(photo.source, /^https:\/\/www\.pexels\.com\/photo\//);
    assert.ok(photo.source.includes(`-${photo.photoId}/`));
    assert.ok(html.includes(`href="${photo.source}"`), `missing public credit for ${photo.file}`);
  }
  const search = JSON.parse(fs.readFileSync('site-search-index.json', 'utf8'))
    .find(page => page.url === 'emergency-preparedness.html');
  assert.ok(search.text.includes('Identify local hazards'));
  assert.ok(!search.text.includes('Individual checklist photo sources'));
  assert.match(fs.readFileSync('emergency-preparedness.css', 'utf8'), /@media print\s*\{[\s\S]*?\.prep-item-photo/);
});

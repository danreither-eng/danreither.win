const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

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
  assert.match(fs.readFileSync('emergency-preparedness.css', 'utf8'), /@media print\s*\{[\s\S]*?\.prep-item-photo/);
});

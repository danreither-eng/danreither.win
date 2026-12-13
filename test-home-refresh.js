const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('homepage places career changers before students and links to both guides', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const career = html.indexOf('id="career-start"');
  const student = html.indexOf('id="students-start"');
  assert.ok(career >= 0 && student > career);
  assert.match(html.slice(career, student), /href="cyberpathways\.html"/);
  assert.match(html.slice(student), /href="students-start-here\.html"/);
  assert.match(fs.readFileSync('cyberpathways.html', 'utf8'), /href="students-start-here\.html"/);
});

test('fresh resources have distinct, credited local images', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const section = html.match(/<section id="fresh-resources"[\s\S]*?<\/section>/)[0];
  const images = [...section.matchAll(/<img src="([^"]+)"/g)].map(match => match[1]);
  const credits = JSON.parse(fs.readFileSync('img-home-refresh/sources.json', 'utf8'));
  assert.equal(images.length, 6);
  assert.equal(new Set(images).size, images.length);
  for (const image of images) {
    assert.ok(fs.existsSync(image), image);
    assert.ok(credits.some(credit => image.endsWith(`/${credit.file}`)), image);
  }
});

test('Around the Hub does not reuse the personal homepage portrait', () => {
  const builder = fs.readFileSync('build-recent-updates.js', 'utf8');
  const homepage = fs.readFileSync('index.html', 'utf8');
  const sources = JSON.parse(fs.readFileSync('img-home-refresh/sources.json', 'utf8'));
  assert.match(builder, /'index\.html': 'img-home-refresh\/around-the-hub\.jpg'/);
  assert.doesNotMatch(builder, /'index\.html': 'dan-reither-headshot\.jpg'/);
  assert.match(homepage, /class="contact-portrait" src="dan-reither-headshot\.jpg"/);
  assert.ok(fs.existsSync('img-home-refresh/around-the-hub.jpg'));
  assert.ok(sources.some(source => source.file === 'around-the-hub.jpg' &&
    source.source === 'https://www.pexels.com/photo/a-team-having-discussion-4623169/'));
});

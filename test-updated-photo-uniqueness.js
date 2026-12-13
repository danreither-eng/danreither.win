const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');

const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const imageSources = html => [...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);

test('updated pages do not repeat photo content', () => {
  for (const page of ['beyond-the-screen.html', 'household-cyber-handbook.html']) {
    const sources = imageSources(fs.readFileSync(page, 'utf8'));
    const hashes = sources.map(source => {
      assert.ok(fs.existsSync(source), `${page}: ${source}`);
      return hash(source);
    });
    assert.equal(new Set(hashes).size, hashes.length, `${page} repeats an image`);
  }
});

test('new photographs are credited and not reused on another page', () => {
  const photos = [
    ['beyond-the-screen.html', 'img-beyond/emergency-first-aid.jpg', 'https://www.pexels.com/photo/first-aid-kit-on-gray-background-5673523/'],
    ['beyond-the-screen.html', 'img-beyond/garden-to-table-photo.jpg', 'https://www.pexels.com/photo/a-person-mixing-a-salad-on-a-glass-bowl-7601411/'],
    ['household-cyber-handbook.html', 'img-home-photos/financial-account-review.jpg', 'https://www.pexels.com/photo/finger-on-calculator-11350076/']
  ];
  const pages = fs.readdirSync('.').filter(file => file.endsWith('.html'));
  for (const [page, file, credit] of photos) {
    const html = fs.readFileSync(page, 'utf8');
    assert.ok(html.includes(credit), `${file} is missing its source credit`);
    const expected = hash(file);
    let uses = 0;
    for (const candidate of pages) {
      for (const source of imageSources(fs.readFileSync(candidate, 'utf8'))) {
        if (fs.existsSync(source) && fs.statSync(source).isFile() && hash(source) === expected) uses++;
      }
    }
    assert.equal(uses, 1, `${file} must appear once across HTML pages`);
  }
});

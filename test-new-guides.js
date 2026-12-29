const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const { MOVES, geometry } = require('./exercise-moves.js');

const read = file => fs.readFileSync(file, 'utf8');
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pages = ['career-grc', 'career-iam', 'career-network-security', 'exercise', 'exercise-sheets'].map(page => `${page}.html`);

test('new guide photos are credited and used only once across the site', () => {
  const uses = new Map();
  for (const page of fs.readdirSync('.').filter(file => file.endsWith('.html'))) {
    for (const [, src] of read(page).matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
      if (fs.existsSync(src)) uses.set(hash(src), (uses.get(hash(src)) || 0) + 1);
    }
  }
  for (const folder of ['img-exercise', 'img-career-paths']) {
    const credits = JSON.parse(read(`${folder}/sources.json`));
    assert.equal(new Set(credits.map(credit => credit.source)).size, credits.length);
    assert.deepEqual(credits.map(credit => credit.file).sort(), fs.readdirSync(folder).filter(file => file.endsWith('.jpg')).sort());
    for (const { file } of credits) assert.equal(uses.get(hash(`${folder}/${file}`)), 1, file);
  }
});

test('local links, anchors and duplicate ids on the new guides', () => {
  for (const page of pages) {
    const html = read(page);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, page);
    assert.doesNotMatch(html, /\sstyle="|<script(?![^>]*\bsrc=)/, `${page} must satisfy the content security policy`);
    for (const [, href] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|\/)/.test(href)) continue;
      const [file, anchor] = href.split('#');
      const target = file.split('?')[0] || page;
      assert.ok(fs.existsSync(target), `${page}: ${href}`);
      if (anchor) assert.ok(read(target).includes(`id="${anchor}"`), `${page}: ${href}`);
    }
  }
});

test('every exercise animation is shown once and stays inside its frame', () => {
  const shown = [...read('exercise.html').matchAll(/data-move="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual([...shown].sort(), Object.keys(MOVES).sort());
  for (const [name, move] of Object.entries(MOVES)) {
    for (let step = 0; step < move.frames.length * 8; step++) {
      const { rope, ...drawn } = geometry(name, step * move.ms / 8); // The rope's curve handle sits outside the frame by design.
      for (const part of Object.values(drawn)) {
        const points = part.d ? part.d.match(/-?[\d.]+/g).map(Number) : [part.cx, part.cy].filter(Number.isFinite);
        points.forEach((value, i) => assert.ok(value >= 0 && value <= (i % 2 ? 150 : 200), `${name}: ${value}`));
      }
    }
  }
});

test('every exercise explains its benefit and every section has thirteen moves', () => {
  const sections = read('exercise.html').split('<section class="pathway-group"').filter(part => part.includes('data-move='));
  assert.equal(sections.length, 12);
  for (const section of sections) {
    assert.equal((section.match(/data-move=/g) || []).length, 13);
    assert.equal((section.match(/class="move-benefit"/g) || []).length, 13);
  }
});

test('printable sheets show all thirteen moves for every section', () => {
  const sheets = read('exercise-sheets.html').split('<div class="sheet-wrap"').filter(part => part.includes('sheet-more'));
  assert.equal(sheets.length, 12);
  for (const sheet of sheets) assert.equal((sheet.match(/<svg /g) || []).length, 26);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') return [];
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(filename);
    return entry.isFile() && entry.name.endsWith('.html') ? [filename] : [];
  });
}

test('explicit page favicons use the shared shield', () => {
  const pages = htmlFiles('.');
  assert.ok(pages.length > 0, 'No HTML pages found');
  for (const page of pages) {
    const html = fs.readFileSync(page, 'utf8');
    const links = html.match(/<link\b(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi) || [];
    for (const link of links) {
      const rel = link.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      if (!rel || !(rel[1] || rel[2] || rel[3]).toLowerCase().split(/\s+/).includes('icon')) continue;
      const href = link.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      assert.equal(href && (href[1] || href[2] || href[3]), '/favicon.svg', `${page}: ${link}`);
    }
  }
});

test('shared SVG and default ICO contain the shield at usable sizes', () => {
  const svg = fs.readFileSync('favicon.svg', 'utf8');
  assert.match(svg, /<svg\b/);
  assert.ok(svg.includes('\u{1f6e1}'), 'SVG must contain the shield');

  const ico = fs.readFileSync('favicon.ico');
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 4);
  const sizes = [16, 32, 48, 64];
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + index * 16;
    assert.equal(ico[entry], size);
    assert.equal(ico[entry + 1], size);
    const length = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    assert.ok(length > 24 && offset >= 70 && offset + length <= ico.length);
    const image = ico.subarray(offset, offset + length);
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.toString('ascii', 12, 16), 'IHDR');
    assert.equal(image.readUInt32BE(16), size);
    assert.equal(image.readUInt32BE(20), size);
  }
});

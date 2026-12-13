const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const crypto = require('crypto');
const html = fs.readFileSync('certification-pathways.html', 'utf8');

test('all photographed career branches lead to distinct, substantial credential maps', () => {
  const nodes = [...html.matchAll(/<a class="cert-mind-node" href="#(cert-branch-[^"]+)"><img src="([^"]+)"/g)];
  assert.equal(nodes.length, 14);
  assert.equal(new Set(nodes.map(node => node[1])).size, 14);
  const images = nodes.map(node => {
    assert.ok(fs.existsSync(node[2]), node[2]);
    return crypto.createHash('sha256').update(fs.readFileSync(node[2])).digest('hex');
  });
  assert.equal(new Set(images).size, 14);
  for (const [, id] of nodes) {
    const branch = html.match(new RegExp(`<details class="cert-branch" id="${id}">([\\s\\S]*?)<\\/details>`));
    assert.ok(branch, id);
    assert.equal((branch[1].match(/class="cert-graph-lane"/g) || []).length, 3, id);
    const choices = [...branch[1].matchAll(/<li><a href="([^"]+)"/g)].map(match => match[1]);
    assert.ok(choices.length >= 7, id);
    assert.equal(new Set(choices).size, choices.length, id);
    for (const choice of choices) {
      if (!choice.startsWith('https://')) assert.ok(fs.existsSync(choice), `${id}: ${choice}`);
    }
    assert.match(branch[1], /Photo source/);
  }
});

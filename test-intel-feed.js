const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('workers/intel-feed/index.js', 'utf8').replace('export default', 'const worker =');
const { parseLatest, pageItem } = vm.runInNewContext(`${source}\n({ parseLatest, pageItem })`, { URL, Date });
const plain = value => JSON.parse(JSON.stringify(value));

test('CTI Watch cards show only the headline', () => {
  const card = (severity, age) => `<div><span>Securelist (Kaspersky)</span>${severity}<span>${age}</span></div>` +
    '<div>What happens after infection? A look at C2 methods</div><p>Kaspersky experts looked at malware.</p>';
  for (const html of [card('<span>MED</span>', '1<!-- -->h ago'), card('', 'just now')]) {
    assert.equal(pageItem('https://securelist.com/post/', html, 'https://ctiwatch.com/articles', 'ctiwatch').title,
      'What happens after infection? A look at C2 methods');
  }
  assert.equal(pageItem('https://ctiwatch.com/alerts', card('', '2h ago'), 'https://ctiwatch.com/articles', 'ctiwatch'), null);
  assert.equal(pageItem('https://example.com/', '<span>A link that is not an article card</span>', 'https://ctiwatch.com/articles', 'ctiwatch'), null);
});

test('CyberNetSec cards drop the raw Markdown summary', () => {
  const item = pageItem('/publications/daily-threat-publications-2026-12-24/',
    '<h3>New Ransomware and Supply Chain Attacks</h3><p>**New Threats and Advisories:** * **Example:** text</p>',
    'https://cyber.netsecops.io/publications/', 'cybernet');
  assert.deepEqual(plain(item), {
    title: 'New Ransomware and Supply Chain Attacks',
    link: 'https://cyber.netsecops.io/publications/daily-threat-publications-2026-12-24/',
    date: '2026-12-24T12:00:00.000Z'
  });
});

test('newsletter sign-up pages are never treated as news', () => {
  const entry = (title, link, date) => `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate></item>`;
  const latest = parseLatest(entry('Check Your Inbox', 'https://blog.it-learn.io/newsletter/confirm/', 'Tue, 29 Dec 2026 00:00:00 +0000') +
    entry('Real story', 'https://blog.it-learn.io/posts/real/', 'Mon, 28 Dec 2026 00:00:00 +0000'));
  assert.equal(latest.title, 'Real story');
});

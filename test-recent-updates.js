const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { isMeaningful, routesFor, imageCandidates } = require('./build-recent-updates');
const { isShelfUpdate, isOffScreenUpdate } = require('./recent-update-policy');

test('ignores cache-version-only HTML changes but keeps content changes', () => {
  const old = '<link href="styles.css?v=old"><script src="script.js?v=old"></script><h1>Old</h1>';
  assert.equal(isMeaningful('sample.html', old, old.replaceAll('v=old', 'v=new')), false);
  assert.equal(isMeaningful('sample.html', old, old.replace('Old', 'New')), true);
});

test('ignores event refresh timestamps when event content is unchanged', () => {
  const first = JSON.stringify({ updatedAt: 'one', events: [{ title: 'Event' }] });
  const second = JSON.stringify({ updatedAt: 'two', events: [{ title: 'Event' }] });
  const changed = JSON.stringify({ updatedAt: 'two', events: [{ title: 'Different' }] });
  assert.equal(isMeaningful('cyber-events.json', first, second), false);
  assert.equal(isMeaningful('cyber-events.json', first, changed), true);
});

test('maps guide images and relevant assets to their pages and rejects traversal', () => {
  assert.deepEqual(routesFor('img-emergency-preparedness/go-bag.jpg'), ['emergency-preparedness.html']);
  assert.deepEqual(routesFor('img-cert-mindmap/identity.jpg'), ['certification-pathways.html']);
  assert.deepEqual(routesFor('img-home-refresh/students.jpg'), ['index.html']);
  assert.deepEqual(routesFor('home-refresh.css'), ['index.html']);
  assert.deepEqual(routesFor('cyber-events.js'), ['cyber-events.html']);
  assert.deepEqual(routesFor('../outside.html'), []);
});

test('selects local, topic-specific update images and rejects traversal', () => {
  assert.equal(imageCandidates('cyber-events.html')[0], 'img-career-resources/005.jpg');
  assert.equal(imageCandidates('emergency-preparedness.html')[0], 'img-emergency-preparedness/household-plan.jpg');
  assert.deepEqual(imageCandidates('../outside.html'), []);
});

test('excludes all Reserve Shelf pages, including future titles and anchors', () => {
  for (const url of ['reserve-shelf.html', 'reserve-shelf-image-credits.html', 'single-malt-scotch.html',
    'best-bourbons.html', 'best-wines.html', 'best-beers.html', 'wineries.html']) {
    assert.equal(isShelfUpdate(url, 'Updated page'), true, url);
    assert.equal(isShelfUpdate(`${url}#details`, 'Updated page'), true, url);
  }
  assert.equal(isShelfUpdate('new-collection.html', 'A new guide | The Reserve Shelf'), true);
  assert.equal(isShelfUpdate('new-collection.html', 'The Top Shelf'), true);
  assert.equal(isShelfUpdate('garden.html', 'My Garden'), false);
  assert.equal(isShelfUpdate('index.html', 'CyberPro Hub'), false);
});

test('radar hides shelf entries from an older feed and updates its count', async () => {
  function element() {
    return {
      children: [], hidden: false, attributes: {},
      appendChild(child) { this.children.push(child); },
      append(...children) { this.children.push(...children); },
      replaceChildren() { this.children = []; },
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return this.attributes[name]; }
    };
  }
  const list = element();
  const status = element();
  const more = element();
  const offScreen = element();
  const offScreenLinks = element();
  const elements = { 'recent-updates-list': list, 'recent-updates-status': status, 'recent-updates-more': more,
    'recent-updates-offscreen': offScreen, 'recent-updates-offscreen-links': offScreenLinks };
  const date = new Date().toISOString();
  const updates = [
    { url: 'best-beers.html', title: 'Beer', description: 'Updated', date },
    { url: 'new.html', title: 'Collection | The Reserve Shelf', description: 'Updated', date },
    { url: 'garden.html', title: 'My Garden', description: 'Updated', date },
    { url: 'ransomware-readiness.html', title: 'Ransomware', description: 'Updated', date }
  ];
  vm.runInNewContext(fs.readFileSync('recent-updates.js', 'utf8'), {
    document: { getElementById: id => elements[id], createElement: element },
    window: { recentUpdatePolicy: { isShelfUpdate, isOffScreenUpdate } },
    fetch: async () => ({ ok: true, json: async () => ({ generatedAt: date, updates }) }),
    Date
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(list.children.length, 1);
  assert.equal(list.children[0].children[0].href, 'ransomware-readiness.html');
  assert.deepEqual(offScreenLinks.children.map(item => item.children[0].href), ['garden.html']);
  assert.equal(offScreen.hidden, false);
  assert.equal(status.textContent, '1 cybersecurity page updated in the last seven days.');
  assert.equal(more.hidden, true);
});

test('radar shows the most recent older updates in a quiet week', async () => {
  const element = () => ({
    children: [], hidden: false, attributes: {},
    appendChild(child) { this.children.push(child); },
    append(...children) { this.children.push(...children); },
    replaceChildren() { this.children = []; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; }
  });
  const elements = { 'recent-updates-list': element(), 'recent-updates-status': element(), 'recent-updates-more': element(),
    'recent-updates-offscreen': element(), 'recent-updates-offscreen-links': element() };
  const daysAgo = days => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const latest = [
    { url: 'garden.html', title: 'My Garden', description: 'Updated', date: daysAgo(20) },
    { url: 'best-beers.html', title: 'Beer', description: 'Updated', date: daysAgo(12) },
    { url: 'cyber-events.html', title: 'Events', description: 'Updated', date: daysAgo(15) }
  ];
  vm.runInNewContext(fs.readFileSync('recent-updates.js', 'utf8'), {
    document: { getElementById: id => elements[id], createElement: element },
    window: { recentUpdatePolicy: { isShelfUpdate, isOffScreenUpdate } },
    fetch: async () => ({ ok: true, json: async () => ({ generatedAt: daysAgo(0), updates: [], latest }) }),
    Date
  });
  await new Promise(resolve => setImmediate(resolve));
  const list = elements['recent-updates-list'];
  assert.deepEqual(list.children.map(item => item.children[0].href), ['cyber-events.html']);
  assert.equal(elements['recent-updates-offscreen'].hidden, true);
  assert.match(elements['recent-updates-status'].textContent, /most recent updates/);
});

test('link-preview tag changes and the 404 page do not count as page updates', () => {
  const old = '<title>Page</title><h1>Same</h1>';
  const tagged = '<title>Page</title>\n<link rel="canonical" href="https://danreither.win/a.html">\n<meta property="og:title" content="Page">\n<meta name="twitter:card" content="summary"><h1>Same</h1>';
  assert.equal(isMeaningful('sample.html', old, tagged), false);
  assert.equal(isMeaningful('sample.html', old, tagged.replace('Same', 'New')), true);
  assert.deepEqual(routesFor('404.html'), []);
});

test('separates personal pages from cybersecurity pages', () => {
  for (const url of ['garden-garlic.html', 'coffee.html', 'philadelphia-restaurants.html', 'beyond-the-screen.html']) assert.equal(isOffScreenUpdate(url, ''), true, url);
  assert.equal(isOffScreenUpdate('new.html', 'New guide | Beyond the Screen'), true);
  for (const url of ['index.html', 'cyber-events.html', 'household-cyber-handbook.html', 'career-iam.html']) assert.equal(isOffScreenUpdate(url, 'Guide'), false, url);
});

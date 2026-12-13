const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isMeaningful, routesFor, imageCandidates } = require('./build-recent-updates');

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

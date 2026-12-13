const { test } = require('node:test');
const assert = require('node:assert/strict');
const { extractEvents, refreshSource } = require('./update-cyber-events');

const source = { id: 'regional', url: 'https://example.com/events' };
const event = overrides => ({
  '@type': 'Event',
  name: 'Local security meetup',
  startDate: '2027-01-06',
  endDate: '2027-01-06',
  eventStatus: 'https://schema.org/EventScheduled',
  location: { name: 'Meeting Hall', address: { addressLocality: 'Philadelphia', addressRegion: 'PA' } },
  url: 'https://example.com/event',
  ...overrides
});
const page = records => `<script type="application/ld+json">${JSON.stringify(records)}</script>`;

test('accepts a nearby scheduled event and stable identifier', () => {
  const first = extractEvents(page(event()), source);
  const reordered = extractEvents(page([event({ startDate: '2026-01-06' }), event()]), source);
  assert.equal(first.length, 1);
  assert.equal(first[0].start, '2027-01-06');
  assert.equal(first[0].id, reordered[0].id);
  assert.equal(first[0].location, 'Meeting Hall, Philadelphia, PA');
});

test('only includes valid, dated, in-person events within the region', () => {
  const outside = { name: 'Far Hall', address: { addressLocality: 'Pittsburgh', addressRegion: 'PA' } };
  const online = { name: 'Online', address: { addressLocality: 'Philadelphia', addressRegion: 'PA' } };
  const closeGeo = { name: 'Nearby Hall', geo: { latitude: 40.1, longitude: -75.1 } };
  const farGeo = { name: 'Far Hall', geo: { latitude: 40.4406, longitude: -79.9959 } };
  const results = extractEvents(page([
    event({ location: outside }), event({ location: online }), event({ location: farGeo }),
    event({ location: closeGeo, url: 'https://example.com/nearby' }),
    event({ eventStatus: 'https://schema.org/EventCancelled' }),
    event({ eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode' }),
    event({ startDate: '2027-02-30' }), event({ endDate: '2026-12-31' }),
    event({ url: 'javascript:alert(1)' }), event({ url: 'https://example.com/\nBEGIN:VEVENT' })
  ]), source);
  assert.equal(results.length, 1);
  assert.equal(results[0].url, 'https://example.com/nearby');
});

test('signals a broken or changed source rather than pretending it is empty', () => {
  assert.throws(() => extractEvents('<html></html>', source), /No structured data/);
  assert.throws(() => extractEvents(page({ '@type': 'WebPage' }), source), /No structured event/);
  assert.throws(() => extractEvents('<script type="application/ld+json">{bad}</script>', source), /Invalid structured data/);
});

test('a failed source retains its previous events and last successful refresh', async () => {
  const previous = {
    sources: [{ id: 'regional', lastSuccess: '2026-12-01T10:00:00Z' }],
    events: [{ title: 'Retained', source: 'regional' }, { title: 'Other', source: 'other' }]
  };
  const result = await refreshSource(source, previous, '2026-12-02T10:00:00Z',
    async () => ({ ok: false, status: 503 }));
  assert.equal(result.status.lastSuccess, '2026-12-01T10:00:00Z');
  assert.match(result.status.error, /failed/i);
  assert.deepEqual(result.events.map(item => item.title), ['Retained']);
});

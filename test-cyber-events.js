const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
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

test('treats a city page with a Datebook but no local events as empty, not broken', () => {
  const quiet = page({ '@type': 'WebPage' }) + '<h2 id="datebook">Datebook</h2>';
  assert.deepEqual(extractEvents(quiet, source), []);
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

async function renderPage(fetchResponse) {
  class Element {
    constructor(tag) {
      this.tagName = tag;
      this.children = [];
      this.listeners = {};
      this.classList = { toggle() {}, add() {} };
    }
    appendChild(child) { this.children.push(child); return child; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(name, callback) { this.listeners[name] = callback; }
    setAttribute() {}
  }
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element('div'));
      return elements.get(id);
    },
    createElement: tag => new Element(tag),
    createTextNode: text => ({ textContent: text })
  };
  vm.runInNewContext(fs.readFileSync('cyber-events.js', 'utf8'), {
    document, URL, Intl, Date, TextEncoder, Blob, setTimeout,
    fetch: async () => fetchResponse
  });
  await new Promise(resolve => setImmediate(resolve));
  return elements;
}

test('full-year listing shows every valid 2027 event in order independent of the calendar month', async () => {
  const data = JSON.parse(fs.readFileSync('cyber-events.json', 'utf8'));
  const elements = await renderPage({ ok: true, json: async () => data });
  const list = elements.get('events-year-list');
  const titles = () => list.children.map(card => card.children[0].children[0].textContent);
  const expected = data.events.filter(item => item.start.startsWith('2027-'))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title))
    .map(item => item.title);
  assert.ok(expected.length > 1);
  assert.deepEqual(titles(), expected);
  elements.get('next-month').listeners.click();
  assert.deepEqual(titles(), expected);
  assert.ok(list.children.every(card => card.children.some(child => child.className === 'event-download')));
});

test('full-year listing reports empty and failed event feeds', async () => {
  const data = JSON.parse(fs.readFileSync('cyber-events.json', 'utf8'));
  data.events = [];
  const empty = await renderPage({ ok: true, json: async () => data });
  assert.match(empty.get('events-year-list').children[0].textContent, /No dated events/);
  const failed = await renderPage({ ok: false, status: 503 });
  assert.match(failed.get('events-year-list').textContent, /unavailable/i);
  assert.match(failed.get('events-status').textContent, /503/);
});

test('2026 archive is a readable, source-linked selection of past events', () => {
  const html = fs.readFileSync('cyber-events.html', 'utf8');
  const archive = html.match(/<section class="events-panel" id="events-2026">([\s\S]*?)<\/section>/);
  assert.ok(archive);
  assert.match(archive[1], /not a complete record/i);
  const cards = [...archive[1].matchAll(/<li><article class="event-card">([\s\S]*?)<\/article><\/li>/g)];
  assert.ok(cards.length >= 10);
  assert.ok(cards.every(([, card]) => /href="https:\/\//.test(card) && /2026/.test(card)));
});

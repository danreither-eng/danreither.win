// Refresh regional calendar listings from published structured event data.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const output = path.join(root, 'cyber-events.json');
const seed = JSON.parse(fs.readFileSync(path.join(root, 'cyber-events-seed.json'), 'utf8'));
const sources = [
  { id: 'philadelphia', url: 'https://www.securitycalendar.com/philadelphia-pa.html' },
  { id: 'newark', url: 'https://www.securitycalendar.com/newark-de.html' }
];
const locations = {
  philadelphia: ['PA'], 'king of prussia': ['PA'], malvern: ['PA'], chesterbrook: ['PA'],
  audubon: ['PA'], glenside: ['PA'], aston: ['PA'], 'west chester': ['PA'],
  allentown: ['PA'], bethlehem: ['PA'], reading: ['PA'], doylestown: ['PA'],
  'mount laurel': ['NJ'], glassboro: ['NJ'], 'cherry hill': ['NJ'], trenton: ['NJ'],
  princeton: ['NJ'], camden: ['NJ'], 'moorestown': ['NJ'],
  newark: ['DE'], wilmington: ['DE']
};
const validDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
};
const safeUrl = value => {
  try { return typeof value === 'string' && !/[\u0000-\u001f\u007f]/.test(value) && new URL(value).protocol === 'https:'; } catch { return false; }
};
function withinRadius(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || latitude == null || longitude == null ||
      lat < -90 || lat > 90 || lon < -180 || lon > 180) return false;
  const radians = value => value * Math.PI / 180;
  const dLat = radians(lat - 39.9526);
  const dLon = radians(lon + 75.1652);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(39.9526)) * Math.cos(radians(lat)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) <= 60;
}

function extractEvents(html, source) {
  const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)];
  if (!blocks.length) throw new Error('No structured data found');
  const records = [];
  let structuredEvents = 0;
  const visit = value => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value['@graph'])) visit(value['@graph']);
    const type = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
    if (!type.includes('Event')) return;
    structuredEvents++;
    const start = String(value.startDate || '').slice(0, 10);
    const end = String(value.endDate || value.startDate || '').slice(0, 10);
    const place = value.location;
    const city = String(place?.address?.addressLocality || '').trim();
    const region = String(place?.address?.addressRegion || '').trim().toUpperCase();
    const venue = String(place?.name || '').trim();
    const nearby = place?.geo ? withinRadius(place.geo.latitude, place.geo.longitude)
      : locations[city.toLowerCase()]?.includes(region);
    if (!validDate(start) || !validDate(end) || start.slice(0, 4) !== '2027' || end < start ||
        !nearby || !venue ||
        /\bonline\b|\bvirtual\b/i.test(venue) || /onlineeventattendancemode/i.test(value.eventAttendanceMode || '') ||
        /eventcancelled|eventpostponed/i.test(value.eventStatus || '') ||
        typeof value.name !== 'string' || !value.name.trim() || !safeUrl(value.url)) return;
    records.push({
      id: `${source.id}-${crypto.createHash('sha256').update(`${value.url}|${start}`).digest('hex').slice(0, 16)}`,
      title: value.name.trim().slice(0, 200),
      start, end,
      location: [venue, city && !venue.toLowerCase().includes(city.toLowerCase()) ? city : '', region].filter(Boolean).join(', ').slice(0, 240),
      url: value.url,
      note: 'Listed by SecurityCalendar; check the organizer for current details.',
      source: source.id
    });
  };
  for (const block of blocks) {
    try { visit(JSON.parse(block[1])); } catch (error) {
      throw new Error(`Invalid structured data: ${error.message}`);
    }
  }
  // A city page that still has its Datebook but no local events is empty, not broken.
  const hasDatebook = /<h2\b[^>]*>(?:\s|<[^>]+>)*Datebook\b/i.test(html);
  if (!structuredEvents && !hasDatebook) throw new Error('No structured event records found');
  return records;
}

async function refreshSource(source, previous, updatedAt, fetcher = fetch) {
  try {
    const response = await fetcher(source.url, {
      headers: { 'User-Agent': 'CyberProEventsCalendar/1.0 (+https://danreither.win/cyber-events)' },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const events = extractEvents(await response.text(), source);
    return { status: { ...source, lastSuccess: updatedAt, error: null }, events };
  } catch (error) {
    console.error(`Could not refresh ${source.url}: ${error.message}`);
    const old = previous.sources.find(item => item.id === source.id);
    return {
      status: { ...source, lastSuccess: old?.lastSuccess || null, error: 'Last refresh failed; retained earlier results.' },
      events: previous.events.filter(event => event.source === source.id)
    };
  }
}

async function refresh() {
  let previous = { sources: [], events: [] };
  if (fs.existsSync(output)) previous = JSON.parse(fs.readFileSync(output, 'utf8'));
  const updatedAt = new Date().toISOString();
  const results = await Promise.all(sources.map(source => refreshSource(source, previous, updatedAt)));
  const events = seed.events.map(event => ({ ...event, source: 'manual' }));
  for (const result of results) {
    for (const candidate of result.events) {
      const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '');
      const duplicate = events.some(existing =>
        existing.start === candidate.start &&
        (existing.url.replace(/\/+$/, '') === candidate.url.replace(/\/+$/, '') ||
          normalize(existing.title) === normalize(candidate.title)));
      if (!duplicate) events.push(candidate);
    }
  }
  events.sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  fs.writeFileSync(output, JSON.stringify({
    updatedAt, manualReviewedAt: seed.reviewedAt, sources: results.map(result => result.status), events
  }, null, 2) + '\n');
  if (results.some(result => result.status.error)) process.exitCode = 1;
}

if (require.main === module) refresh().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
module.exports = { extractEvents, refreshSource };

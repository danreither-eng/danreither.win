// Build the homepage's rolling seven-day, page-level change feed from Git history.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { isShelfUpdate, isOffScreenUpdate } = require('./recent-update-policy');

const root = __dirname;
const output = path.join(root, 'recent-updates.json');
const maxAge = 7 * 24 * 60 * 60 * 1000;
const fallbackCount = 6;
const assets = {
  'img-home-refresh/': 'index.html',
  'img-emergency-preparedness/': 'emergency-preparedness.html',
  'img-cyberpathways-expansion/': 'cyberpathways.html',
  'img-cyberpathways-careers/': 'cyberpathways.html',
  'img-ciso-mind-map/': 'ciso-mind-map.html',
  'img-cert-mindmap/': 'certification-pathways.html',
  'img-career-resources/': 'career-resources.html',
  // Must come before the general folder entry below: the first match wins.
  'img-guide-cards/amazon-finds.': 'amazon-finds.html',
  'img-guide-cards/': 'index.html',
  'img-ai-resources/': 'ai-resources.html'
};
const relatedFiles = {
  'home-refresh.css': ['index.html'],
  'emergency-preparedness.css': ['emergency-preparedness.html'],
  'emergency-preparedness.js': ['emergency-preparedness.html'],
  'cyber-events.css': ['cyber-events.html'],
  'cyber-events.js': ['cyber-events.html'],
  'cyber-events-seed.json': ['cyber-events.html'],
  'cyber-events.json': ['cyber-events.html'],
  'certification-map.js': ['certification-pathways.html'],
  'career-pathways.css': ['certification-pathways.html']
};
const imageOverrides = {
  'certification-pathways.html': 'img-cyberpathways-careers/033.jpg',
  'emergency-preparedness.html': 'img-emergency-preparedness/household-plan.jpg',
  'cyber-events.html': 'img-career-resources/005.jpg',
  'students-start-here.html': 'img-cyberpathways-careers/030.jpg',
  'index.html': 'img-home-refresh/around-the-hub.jpg',
  'index.html#update-radar': 'img-cyberpathways-expansion/011.jpg'
};
const fallbackImages = [
  'img-cyberpathways-careers/022.jpg',
  'img-cyberpathways-careers/038.jpg',
  'img-cyberpathways-expansion/040.jpg',
  'img-cyberpathways-expansion/119.jpg',
  'img-cyberpathways-expansion/188.jpg'
];
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trimEnd();
const validPath = value => /^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(value) && !value.split('/').includes('..');
const normalizeHtml = html => html.replace(/\r\n/g, '\n')
  .replace(/(styles\.css|script\.js|career-pathways\.css)\?v=[^"'\s>]+/g, '$1')
  // The automatic revision date is not a content change.
  .replace(/<time class="revision-date"[^>]*>[^<]*<\/time>/g, '')
  // Link-preview tags are not visible content, so they do not count as page updates.
  .replace(/\s*<(?:meta (?:property="og:|name="twitter:)|link rel="canonical")[^>]*>/g, '');

function isMeaningful(file, before, after) {
  if (file.endsWith('.html')) return normalizeHtml(before || '') !== normalizeHtml(after || '');
  if (file === 'cyber-events.json' && before && after) {
    try { return JSON.stringify(JSON.parse(before).events) !== JSON.stringify(JSON.parse(after).events); } catch { return true; }
  }
  return true;
}

function titleFor(file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return null;
  const html = fs.readFileSync(full, 'utf8');
  const match = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!match) return null;
  return match[1].replace(/<[^>]*>/g, '').replace(/\s*\|\s*CyberPro Hub.*/i, '')
    .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
}

function routesFor(file) {
  if (!validPath(file)) return [];
  if (file === '404.html') return [];
  if (file.endsWith('.html')) return [file];
  if (relatedFiles[file]) return relatedFiles[file];
  const prefix = Object.keys(assets).find(item => file.startsWith(item));
  return prefix ? [assets[prefix]] : [];
}

function imageCandidates(url) {
  const file = url.split('#')[0];
  const htmlPath = path.join(root, file);
  if (!validPath(file) || !fs.existsSync(htmlPath)) return [];
  const html = fs.readFileSync(htmlPath, 'utf8');
  const main = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || [null, ''])[1];
  const images = [...main.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);
  return [imageOverrides[url], ...images, ...fallbackImages].filter(value => value && validPath(value) &&
    /\.(?:jpg|jpeg|png|webp)$/i.test(value) && fs.existsSync(path.join(root, value)));
}

function addImages(updates) {
  const used = new Set();
  for (const update of updates) {
    for (const image of imageCandidates(update.url)) {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, image))).digest('hex');
      if (used.has(hash)) continue;
      used.add(hash);
      update.image = image;
      break;
    }
  }
}

function show(revision, file) {
  if (!revision) return '';
  if (!git('ls-tree', '-r', '--name-only', revision, '--', file)) return '';
  return execFileSync('git', ['show', `${revision}:${file}`], {
    cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024
  });
}

function collect(change, found) {
  for (const file of change.files) {
    if (!validPath(file)) continue;
    const routes = routesFor(file);
    if (routes.length && (file.endsWith('.html') || file === 'cyber-events.json')) {
      const before = show(change.before, file);
      const after = change.working
        ? (fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : '')
        : show(change.sha, file);
      if (!isMeaningful(file, before, after)) continue;
    }
    for (const route of routes) {
      const title = titleFor(route);
      if (title && !isShelfUpdate(route, title) && !found.has(route)) found.set(route, { title, url: route, date: change.date, description: change.subject });
    }
    if ((file === 'script.js' || file === 'styles.css') && !found.has('navigation')) {
      found.set('navigation', { title: 'Site navigation and search', url: 'index.html#update-radar', date: change.date, description: change.subject });
    }
  }
}

function sortUpdates(updates) {
  return updates.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) ||
    Number(a.url.startsWith('cert-')) - Number(b.url.startsWith('cert-')) || a.title.localeCompare(b.title));
}

function commitsFrom(...options) {
  const log = git('log', '--first-parent', ...options, '--format=%H%x09%cI%x09%s');
  return log ? log.split('\n').map(line => {
    const [sha, date, ...subject] = line.split('\t');
    return { sha, date, subject: subject.join('\t') };
  }) : [];
}

function changeFor(commit) {
  const parent = git('rev-list', '--parents', '-n', '1', commit.sha).split(' ')[1] || null;
  const files = git('diff-tree', '--root', '--no-commit-id', '--name-only', '--no-renames', '-r', '-m',
    '--first-parent', commit.sha).split('\n').filter(Boolean);
  return { ...commit, files, before: parent };
}

const isCyber = item => !item.url.startsWith('cert-') && !isOffScreenUpdate(item.url, item.title);

// Used only when the seven-day feed has no cybersecurity pages, so the radar always has something to show.
function latestUpdates(now) {
  const found = new Map();
  for (const commit of commitsFrom('-n', '300')) {
    const timestamp = Date.parse(commit.date);
    if (!Number.isFinite(timestamp) || timestamp > now + 60000) continue;
    collect(changeFor(commit), found);
    if ([...found.values()].filter(isCyber).length >= fallbackCount) break;
  }
  return sortUpdates([...found.values()].filter(isCyber)).slice(0, fallbackCount);
}

function build() {
  const now = Date.now();
  const cutoff = now - maxAge;
  const commits = commitsFrom(`--since=${new Date(cutoff).toISOString()}`);
  const changes = [];
  const dirty = git('status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean)
    .map(line => line.slice(3).replace(/\\/g, '/')).filter(validPath);
  if (dirty.length) changes.push({
    date: new Date(now).toISOString(), subject: 'Latest site updates',
    files: dirty, before: 'HEAD', working: true
  });
  for (const commit of commits) changes.push(changeFor(commit));
  const found = new Map();
  for (const change of changes) {
    const timestamp = Date.parse(change.date);
    if (!Number.isFinite(timestamp) || timestamp < cutoff || timestamp > now + 60000) continue;
    collect(change, found);
  }
  const updates = sortUpdates([...found.values()]);
  addImages(updates);
  const feed = { generatedAt: new Date(now).toISOString(), updates };
  if (!updates.some(item => !isOffScreenUpdate(item.url, item.title))) {
    feed.latest = latestUpdates(now);
    addImages(feed.latest);
  }
  fs.writeFileSync(output, JSON.stringify(feed, null, 2) + '\n');
  console.log(`Recorded ${updates.length} recently updated pages.`);
}

if (require.main === module) {
  try { build(); } catch (error) { console.error(`Could not build recent updates: ${error.message}`); process.exitCode = 1; }
}
module.exports = { normalizeHtml, isMeaningful, routesFor, imageCandidates };

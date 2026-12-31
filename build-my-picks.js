// Builds my-picks.html from my-picks.json, and tags every Amazon link on every page of the site.
//   node build-my-picks.js                      writes the public page and, once trackingId is set, tags Amazon links site-wide
//   node build-my-picks.js --preview out.html   writes a review copy that also shows suggested picks
// A pick appears on the public page only when its status is "live", trackingId is set and a product has an ASIN.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const DISCLOSURE = 'As an Amazon Associate I earn from qualifying purchases.';
const ASIN = /^[A-Z0-9]{10}$/;
const TAG = /^[A-Za-z0-9-]+-2[0-9]$/;
const SOURCES = { 'motorcycle-carry-list': 'Already on your Motorcycle Carry List', orders: 'From your Amazon orders', suggestion: 'Suggested pick' };

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function load(file = path.join(root, 'my-picks.json')) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.trackingId && !TAG.test(data.trackingId)) throw new Error(`trackingId "${data.trackingId}" does not look like an Associates tracking ID (for example yourname-20).`);
  const ids = new Set();
  for (const category of data.categories) {
    if (!/^[a-z0-9-]+$/.test(category.id) || ids.has(category.id)) throw new Error(`Category id "${category.id}" must be unique lowercase letters, numbers and hyphens.`);
    ids.add(category.id);
    for (const item of category.items) {
      if (!['live', 'suggested', 'retired'].includes(item.status)) throw new Error(`"${item.name}" has unknown status "${item.status}".`);
      if (!SOURCES[item.source]) throw new Error(`"${item.name}" has unknown source "${item.source}".`);
      if (!item.products || !item.products.length) throw new Error(`"${item.name}" lists no products.`);
      for (const product of item.products) {
        if (product.asin && !ASIN.test(product.asin)) throw new Error(`"${product.label}" has an ASIN that is not 10 capital letters or numbers.`);
      }
      if (item.context && !/^[a-z0-9-]+\.html(#[a-z0-9-]+)?$/.test(item.context)) throw new Error(`"${item.name}" has an odd context link.`);
      if (item.image) {
        if (!/^img-[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp|svg)$/.test(item.image.src) || !fs.existsSync(path.join(root, item.image.src))) throw new Error(`"${item.name}" has a missing or odd image ${item.image.src}.`);
        if (!item.image.alt || !item.image.credit || !item.image.credit.author) throw new Error(`"${item.name}" needs image alt text and a credit.`);
      }
    }
  }
  return data;
}

function amazonUrl(asin, tag) {
  return `https://www.amazon.com/dp/${asin}/?tag=${encodeURIComponent(tag)}`;
}

function productLine(product, tag) {
  const desc = product.desc ? `<span>${esc(product.desc)}</span>` : '';
  if (product.asin && tag) {
    return `<li><a href="${esc(amazonUrl(product.asin, tag))}" target="_blank" rel="sponsored noopener">${esc(product.label)} (paid link)</a>${desc}</li>`;
  }
  return `<li><strong>${esc(product.label)}</strong> <em class="picks-pending">link added once your tracking ID${product.asin ? ' is' : ' and ASIN are'} set</em>${desc}</li>`;
}

function render(data, { preview = false } = {}) {
  const tag = data.trackingId;
  const shown = item => preview ? item.status !== 'retired' : item.status === 'live' && tag && item.products.some(p => p.asin);
  const categories = data.categories
    .map(category => ({ ...category, items: category.items.filter(shown) }))
    .filter(category => category.items.length);

  const card = item => {
    const products = (preview ? item.products : item.products.filter(p => p.asin)).map(p => productLine(p, tag)).join('');
    const waiting = item.status !== 'live' ? ': confirm before it goes live' : (item.products.some(p => p.asin) ? '' : ': needs a link before it shows');
    const badge = preview ? `<span class="picks-badge">${esc(SOURCES[item.source])}${waiting}</span>` : '';
    const note = preview && item.note ? `<p class="picks-note">Note: ${esc(item.note)}</p>` : '';
    const context = item.context ? `<a class="card-link" href="${esc(item.context)}">See it on my carry list &rarr;</a>` : '';
    const photo = item.image
      ? `<img class="personal-card-photo" src="${esc(item.image.src)}" alt="${esc(item.image.alt)}" loading="lazy">`
      : (preview ? '<div class="picks-photo-needed">Photo needed: send your own photo of it, or Amazon&#39;s image can appear once Creators API access opens.</div>' : '');
    return `<div class="card pathway-card picks-card">${badge}${photo}<h3>${esc(item.name)}</h3><p>${esc(item.why)}</p>${note}<ul class="picks-products">${products}</ul>${context}</div>`;
  };

  const groups = categories.map(category => `<section class="pathway-group" id="${esc(category.id)}"><div class="pathway-group-heading"><h2>${esc(category.title)}</h2><p>${esc(category.blurb)}</p></div><div class="pathway-grid">${category.items.map(card).join('\n')}</div></section>`).join('\n');
  const index = categories.map(category => `<a href="#${esc(category.id)}">${esc(category.title)}</a>`).join('\n');
  const empty = '<div class="card"><p>New picks are on the way. Check back soon.</p></div>';
  const credited = categories.flatMap(c => c.items).filter(i => i.image);
  const creditLine = ({ name, image: { credit: c } }) => {
    if (!c.url) return `<li>${esc(name)}: ${esc(c.author)}.</li>`;
    const license = c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.license)}</a>` : esc(c.license);
    return `<li>${esc(name)}: ${esc(c.author)}, <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.site)}</a>, ${license}.</li>`;
  };
  const credits = credited.length ? `<details class="personal-photo-credits"><summary>Photo credits</summary><p>Photos are resized and may be cropped. They show the kind of item and may not be the exact product linked.</p><ul>${[...new Map(credited.map(i => [i.image.src, i])).values()].map(creditLine).join('')}</ul></details>` : '';
  const reviewed = data.lastReviewed ? `<p class="picks-reviewed">Last reviewed ${esc(data.lastReviewed)}.</p>` : '';
  const banner = preview ? '<div class="card picks-preview-banner"><p><strong>Preview only.</strong> Every pick is shown with a label for where it came from. The public page lists only picks marked live, and only once your tracking ID is set.</p></div>' : '';
  const description = 'Products Dan Reither personally uses and recommends, each with a short note on why: security keys, certification study guides, home office, backup power, garden, pets, kitchen and motorcycle gear.';

  return `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><title>My Picks | Beyond the Screen</title>
<link rel="canonical" href="https://danreither.win/my-picks.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CyberPro Hub">
<meta property="og:title" content="My Picks | Beyond the Screen">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://danreither.win/my-picks.html">
<meta property="og:image" content="https://danreither.win/dan-reither-cyberpro.png">
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap" rel="stylesheet"><link rel="stylesheet" href="styles.css?v=guide-20261230"><link rel="stylesheet" href="beyond-the-screen.css?v=picks-20261231"></head>
<body><div class="grid-bg"></div><header class="site-header"><div class="container header-inner"><a href="index.html" class="logo"><span class="logo-icon">🛡️</span><span class="logo-text">CyberPro<span class="accent">Hub</span></span></a><nav class="main-nav" aria-label="Main navigation"><a href="index.html">Main Hub</a><a href="beyond-the-screen.html">Beyond the Screen</a><a href="index.html#new-guides">All Guides</a></nav><button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">🌙</button></div></header>
<main><section class="hero pathway-hero"><div class="container"><div class="hero-badge">My Picks</div><h1>Gear I genuinely <span class="gradient-text">recommend.</span></h1><p class="hero-sub">Products I personally use and recommend, from security keys and study guides to garden, kitchen and riding gear, each with a short note on why.</p>${index ? `<nav class="pathway-index" aria-label="My Picks categories">${index}</nav>` : ''}</div></section>
<section class="section section-alt"><div class="container">${banner}<div class="card picks-disclosure" id="disclosure"><p><strong>${DISCLOSURE}</strong> If you buy through a link marked “paid link” on this page, I may earn a small commission at no extra cost to you. Every pick is my own choice and is not endorsed by my employer or by any organization I volunteer with. I never list prices here, so check the current price on Amazon. Amazon may set cookies when you follow a link; this site itself runs no trackers.</p></div>${reviewed}<div class="pathway-groups">${groups || empty}</div>${credits}<p class="picks-back"><a href="beyond-the-screen.html">More from Beyond the Screen &rarr;</a></p></div></section></main>
<footer class="site-footer"><div class="container footer-inner"><div class="footer-brand"><span class="logo-icon">🛡️</span><span>CyberPro Hub</span></div><a href="index.html#new-guides">Explore all guides</a><a href="index.html">Home</a></div></footer><script src="script.js?v=guide-20261230b"></script></body></html>
`;
}

// Amazon links on any page get the tracking ID, a "(paid link)" label and rel="sponsored",
// and the page gets the Associates disclosure after its hero text. Running it again changes nothing.
// Product links become plain amazon.com/dp/ASIN links; other amazon.com links keep their path and gain the tag.
const MARK = '<!-- associates-disclosure -->';
const AMAZON_HOST = /^(?:www\.|smile\.)?amazon\.com$/i;
const SHORT_HOST = /^(?:amzn\.to|amzn\.com|a\.co)$/i;

function amazonHref(href, tag) {
  let url;
  try { url = new URL(href.replace(/&amp;/g, '&')); } catch { return null; }
  if (!AMAZON_HOST.test(url.hostname)) return null;
  const asin = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN)\/([A-Z0-9]{10})(?:[/?]|$)/i);
  if (asin) return amazonUrl(asin[1].toUpperCase(), tag);
  url.hostname = 'www.amazon.com';
  url.searchParams.set('tag', tag);
  return url.toString();
}

function shortLinks(html) {
  return [...html.matchAll(/href="(https?:\/\/([^/"]+)[^"]*)"/g)].filter(m => SHORT_HOST.test(m[2])).map(m => m[1]);
}

function tagPage(html, tag) {
  if (!tag) return html;
  let changed = false;
  let out = html.replace(/<a\b([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (match, before, href, after, label) => {
    const tagged = amazonHref(href, tag);
    if (!tagged) return match;
    changed = true;
    const text = label.replace(/\s*\(paid link\)\s*$/, '');
    const attrs = `${before} ${after}`.replace(/\s(?:target|rel)="[^"]*"/g, ' ').replace(/\s+/g, ' ').trim();
    return `<a${attrs ? ' ' + attrs : ''} href="${tagged.replace(/&/g, '&amp;')}" target="_blank" rel="sponsored noopener">${text} (paid link)</a>`;
  });
  if (changed && !out.includes(MARK) && !out.includes(DISCLOSURE)) {
    const note = `${MARK}<p class="hero-sub associates-note">${DISCLOSURE} Links marked “paid link” go to Amazon; see <a href="my-picks.html#disclosure">My Picks</a> for details.</p>`;
    const hero = out.search(/<p class="hero-sub">[\s\S]*?<\/p>/);
    if (hero !== -1) {
      const end = out.indexOf('</p>', hero) + 4;
      out = out.slice(0, end) + '\n' + note + out.slice(end);
    } else {
      const main = out.search(/<main\b[^>]*>/);
      if (main === -1) throw new Error('No place found for the Associates disclosure.');
      const end = out.indexOf('>', main) + 1;
      out = out.slice(0, end) + `<div class="container">${note}</div>` + out.slice(end);
    }
  }
  return out;
}

function sitePages() {
  return fs.readdirSync(root).filter(name => name.endsWith('.html') && name !== 'my-picks.html');
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const previewAt = args.indexOf('--preview');
  const data = load();
  if (previewAt !== -1) {
    const out = args[previewAt + 1];
    if (!out) throw new Error('Give a file name after --preview.');
    fs.writeFileSync(path.resolve(out), render(data, { preview: true }));
    console.log(`Wrote preview to ${out}.`);
  } else {
    fs.writeFileSync(path.join(root, 'my-picks.html'), render(data));
    const live = data.categories.flatMap(c => c.items).filter(i => i.status === 'live' && data.trackingId && i.products.some(p => p.asin)).length;
    console.log(`Wrote my-picks.html with ${live} live picks.`);
    for (const item of data.categories.flatMap(c => c.items)) {
      if (item.status === 'live' && !item.products.some(p => p.asin)) console.warn(`"${item.name}" is live but stays off the page until a product has an ASIN.`);
    }
    for (const page of sitePages()) {
      const file = path.join(root, page);
      const before = fs.readFileSync(file, 'utf8');
      const after = tagPage(before, data.trackingId);
      if (after !== before) { fs.writeFileSync(file, after); console.log(`Tagged Amazon links on ${page}.`); }
      for (const link of shortLinks(after)) console.warn(`${page}: replace the short link ${link} with its full amazon.com address so it can carry your tag.`);
    }
  }
}

module.exports = { load, render, tagPage, amazonHref, shortLinks, sitePages, amazonUrl, DISCLOSURE };

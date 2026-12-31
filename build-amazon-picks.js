// Builds amazon-picks.html from amazon-picks.json.
//   node build-amazon-picks.js                      writes the public page
//   node build-amazon-picks.js --preview out.html   writes a review copy that also shows suggested picks
// Only picks with status "live" and a valid ASIN appear on the public page, and only once trackingId is set.
const fs = require('fs');
const path = require('path');

const root = __dirname;
const DISCLOSURE = 'As an Amazon Associate I earn from qualifying purchases.';
const ASIN = /^[A-Z0-9]{10}$/;
const TAG = /^[A-Za-z0-9-]+-2[0-9]$/;

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function load(file = path.join(root, 'amazon-picks.json')) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.trackingId && !TAG.test(data.trackingId)) throw new Error(`trackingId "${data.trackingId}" does not look like an Associates tracking ID (for example yourname-20).`);
  for (const category of data.categories) {
    if (!/^[a-z0-9-]+$/.test(category.id)) throw new Error(`Category id "${category.id}" must be lowercase letters, numbers and hyphens.`);
    for (const item of category.items) {
      if (!['live', 'suggested', 'retired'].includes(item.status)) throw new Error(`"${item.name}" has unknown status "${item.status}".`);
      if (item.asin && !ASIN.test(item.asin)) throw new Error(`"${item.name}" has an ASIN that is not 10 letters or numbers.`);
      if (item.status === 'live' && !item.asin) throw new Error(`"${item.name}" is live but has no ASIN.`);
    }
  }
  return data;
}

function amazonUrl(asin, tag) {
  return `https://www.amazon.com/dp/${asin}/?tag=${encodeURIComponent(tag)}`;
}

function render(data, { preview = false } = {}) {
  const tag = data.trackingId;
  const shown = item => preview ? item.status !== 'retired' : item.status === 'live' && item.asin && tag;
  const categories = data.categories
    .map(category => ({ ...category, items: category.items.filter(shown) }))
    .filter(category => category.items.length);

  const card = item => {
    const draft = item.status !== 'live';
    const link = item.asin && tag
      ? `<a class="card-link" href="${esc(amazonUrl(item.asin, tag))}" target="_blank" rel="sponsored noopener">View on Amazon (paid link) ↗</a>`
      : '<span class="card-link picks-pending">Link added once your tracking ID and ASIN are set</span>';
    const badge = preview && draft ? '<span class="picks-badge">Suggested pick: confirm before it goes live</span>' : '';
    const note = preview && item.note ? `<p class="picks-note">Note: ${esc(item.note)}</p>` : '';
    return `<div class="card pathway-card picks-card">${badge}<h3>${esc(item.name)}</h3><p>${esc(item.why)}</p>${note}${link}</div>`;
  };

  const groups = categories.map(category => `<section class="pathway-group" id="${esc(category.id)}"><div class="pathway-group-heading"><h2>${esc(category.title)}</h2><p>${esc(category.blurb)}</p></div><div class="pathway-grid">${category.items.map(card).join('\n')}</div></section>`).join('\n');
  const index = categories.map(category => `<a href="#${esc(category.id)}">${esc(category.title)}</a>`).join('\n');
  const empty = '<div class="card"><p>New picks are on the way. Check back soon.</p></div>';
  const reviewed = data.lastReviewed ? `<p class="picks-reviewed">Last reviewed ${esc(data.lastReviewed)}.</p>` : '';
  const banner = preview ? '<div class="card picks-preview-banner"><p><strong>Preview only.</strong> Suggested picks are shown so you can review them. The public page lists only picks marked live.</p></div>' : '';
  const description = 'Personal product recommendations from Dan Reither: security keys, certification study guides, home resilience, garden, pets and kitchen gear.';

  return `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><title>My Amazon Picks | Beyond the Screen</title>
<link rel="canonical" href="https://danreither.win/amazon-picks.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CyberPro Hub">
<meta property="og:title" content="My Amazon Picks | Beyond the Screen">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://danreither.win/amazon-picks.html">
<meta property="og:image" content="https://danreither.win/dan-reither-cyberpro.png">
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap" rel="stylesheet"><link rel="stylesheet" href="styles.css?v=guide-20261230"><link rel="stylesheet" href="beyond-the-screen.css?v=picks-20261231"></head>
<body><div class="grid-bg"></div><header class="site-header"><div class="container header-inner"><a href="index.html" class="logo"><span class="logo-icon">🛡️</span><span class="logo-text">CyberPro<span class="accent">Hub</span></span></a><nav class="main-nav" aria-label="Main navigation"><a href="index.html">Main Hub</a><a href="index.html#new-guides">All Guides</a><a href="ai-resources.html">AI Resources</a><a href="security-essentials.html">Security Essentials</a></nav><button class="theme-toggle" id="themeToggle" aria-label="Toggle theme">🌙</button></div></header>
<main><section class="hero pathway-hero"><div class="container"><div class="hero-badge">My Amazon picks</div><h1>Gear I genuinely <span class="gradient-text">recommend.</span></h1><p class="hero-sub">A short, personal list of things that have earned their place at home, in the garden and at my desk, each with a line on why I like it.</p>${index ? `<nav class="pathway-index" aria-label="Amazon picks categories">${index}</nav>` : ''}</div></section>
<section class="section section-alt"><div class="container">${banner}<div class="card picks-disclosure" id="disclosure"><p><strong>${DISCLOSURE}</strong> If you buy through a link marked “paid link” on this page, I may earn a small commission at no extra cost to you. Every pick is my own choice and is not endorsed by my employer or by any organization I volunteer with. I never list prices here, so check the current price on Amazon. Amazon may set cookies when you follow a link; this site itself runs no trackers.</p></div>${reviewed}<div class="pathway-groups">${groups || empty}</div><p class="picks-back"><a href="beyond-the-screen.html">More from Beyond the Screen &rarr;</a></p></div></section></main>
<footer class="site-footer"><div class="container footer-inner"><div class="footer-brand"><span class="logo-icon">🛡️</span><span>CyberPro Hub</span></div><a href="index.html#new-guides">Explore all guides</a><a href="index.html">Home</a></div></footer><script src="script.js?v=guide-20261230b"></script></body></html>
`;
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
    fs.writeFileSync(path.join(root, 'amazon-picks.html'), render(data));
    const live = data.categories.flatMap(c => c.items).filter(i => i.status === 'live' && i.asin && data.trackingId).length;
    console.log(`Wrote amazon-picks.html with ${live} live picks.`);
  }
}

module.exports = { load, render, amazonUrl, DISCLOSURE };

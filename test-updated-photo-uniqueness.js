const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');

const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const imageSources = html => [...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]);

test('updated pages do not repeat photo content', () => {
  for (const page of ['beyond-the-screen.html', 'household-cyber-handbook.html', 'garden-canning.html', 'single-malt-scotch.html', 'amazon-finds.html']) {
    const sources = imageSources(fs.readFileSync(page, 'utf8'));
    const hashes = sources.map(source => {
      assert.ok(fs.existsSync(source), `${page}: ${source}`);
      return hash(source);
    });
    assert.equal(new Set(hashes).size, hashes.length, `${page} repeats an image`);
  }
});

test('new photographs are credited and not reused on another page', () => {
  const photos = [
    ['beyond-the-screen.html', 'img-beyond/emergency-first-aid.jpg', 'https://www.pexels.com/photo/first-aid-kit-on-gray-background-5673523/'],
    ['beyond-the-screen.html', 'img-beyond/garden-to-table-photo.jpg', 'https://www.pexels.com/photo/a-person-mixing-a-salad-on-a-glass-bowl-7601411/'],
    ['beyond-the-screen.html', 'img-beyond/canning-jars.jpg', 'https://www.pexels.com/photo/rustic-canned-goods-on-pantry-shelf-33369154/'],
    ['beyond-the-screen.html', 'img-beyond/habanero-peppers.jpg', 'https://www.pexels.com/photo/habanero-peppers-stack-19787806/'],
    ['beyond-the-screen.html', 'img-beyond/motorcycle-riding.jpg', 'https://www.pexels.com/photo/motorcyclist-in-full-gear-riding-on-a-scenic-road-32048391/'],
    ['beyond-the-screen.html', 'img-beyond/bed-breakfast-breakfast.jpg', 'https://www.pexels.com/photo/tray-with-breakfast-on-bed-near-book-5591661/'],
    ['beyond-the-screen.html', 'img-beyond/bourbon-glass.jpg', 'https://www.pexels.com/photo/whiskey-in-a-glass-and-bottle-on-brown-surface-11861633/'],
    ['beyond-the-screen.html', 'img-beyond/wine-glass.jpg', 'https://www.pexels.com/photo/a-glass-and-bottle-of-red-wine-15063476/'],
    ['beyond-the-screen.html', 'img-beyond/beer-glass.jpg', 'https://www.pexels.com/photo/a-clear-drinking-glass-with-beer-5538223/'],
    ['household-cyber-handbook.html', 'img-home-photos/financial-account-review.jpg', 'https://www.pexels.com/photo/finger-on-calculator-11350076/'],
    ['garden-canning.html', 'img-garden/canning/unique-35567499.jpg', 'https://www.pexels.com/photo/homemade-preserves-in-mason-jars-on-wooden-shelf-35567499/'],
    ['garden-canning.html', 'img-garden/canning/unique-37338213.jpg', 'https://www.pexels.com/photo/assorted-jars-of-preserved-food-in-market-display-37338213/'],
    ['garden-canning.html', 'img-garden/canning/unique-9893190.jpg', 'https://www.pexels.com/photo/green-tomatoes-and-red-tomato-9893190/'],
    ['garden-canning.html', 'img-garden/canning/unique-6588431.jpg', 'https://www.pexels.com/photo/woman-packing-jar-with-orange-jam-6588431/'],
    ['garden-canning.html', 'img-garden/canning/unique-17986741.jpg', 'https://www.pexels.com/photo/jars-of-jams-and-preserves-17986741/'],
    ['reserve-shelf-image-credits.html', 'img-whisky/oban-flight.jpg', 'https://commons.wikimedia.org/wiki/File:Oban_whiskies.jpg'],
    ['reserve-shelf-image-credits.html', 'img-whisky/balvenie-flight.jpg', 'https://www.pexels.com/photo/single-malt-scotch-whisky-with-crystal-glass-38845569/'],
    ['reserve-shelf-image-credits.html', 'img-whisky/lagavulin-flight.jpg', 'https://commons.wikimedia.org/wiki/File:Lagavulin_Single_Malt_Scotch_Whisky_Aged_16_Years.jpg']
  ];
  const certHtml = fs.readFileSync('certification-pathways.html', 'utf8');
  for (const [card, id] of certHtml.matchAll(/<article class="card pathway-card cyber-guide-card"><img[^>]*src="img-cert-mindmap\/unique-cards\/(\d+)\.jpg"[\s\S]*?<\/article>/g)) {
    const source = card.match(new RegExp(`https://www\\.pexels\\.com/photo/[^"]+-${id}/`));
    assert.ok(source, `missing source for ${id}`);
    photos.push(['certification-pathways.html', `img-cert-mindmap/unique-cards/${id}.jpg`, source[0]]);
  }
  assert.equal(photos.length, 29);
  const pages = fs.readdirSync('.').filter(file => file.endsWith('.html'));
  const usesByHash = new Map();
  for (const candidate of pages) {
    for (const source of imageSources(fs.readFileSync(candidate, 'utf8'))) {
      if (!fs.existsSync(source) || !fs.statSync(source).isFile()) continue;
      const digest = hash(source);
      usesByHash.set(digest, (usesByHash.get(digest) || 0) + 1);
    }
  }
  for (const [page, file, credit] of photos) {
    const html = fs.readFileSync(page, 'utf8');
    assert.ok(html.includes(credit), `${file} is missing its source credit`);
    assert.equal(usesByHash.get(hash(file)), 1, `${file} must appear once across HTML pages`);
  }
});

// Swaps stand-in photos for Amazon's own product photos as cards scroll into view.
// Any failure leaves the stand-ins in place.
(() => {
  const cards = new Map();
  for (const card of document.querySelectorAll('.finds-item')) {
    const link = card.querySelector('h3 a[href*="amazon.com/dp/"]');
    const asin = link && link.href.match(/\/dp\/([A-Z0-9]{10})/);
    if (!asin) continue;
    if (!cards.has(asin[1])) cards.set(asin[1], []);
    cards.get(asin[1]).push({ card, link });
  }
  if (!cards.size || !('IntersectionObserver' in window)) return;

  // Must match the batching in workers/amazon-images.
  const asins = [...cards.keys()];
  const requested = new Set();
  let queue = Promise.resolve();
  let stopped = false;

  const showNotice = () => {
    const note = document.querySelector('.affiliate-note');
    if (!note || note.dataset.amazonPhotos) return;
    note.dataset.amazonPhotos = 'true';
    note.textContent = note.textContent.replace('Photos show the type of item, not the exact product.',
      'Product photos come from Amazon where available; other photos show the type of item. Certain content on this page comes from Amazon, is provided "as is" and may change or be removed at any time.');
  };

  const swap = (asin, image) => {
    for (const { card, link } of cards.get(asin) || []) {
      const picture = card.querySelector('.finds-picture');
      const img = new Image();
      img.alt = link.textContent;
      img.decoding = 'async';
      img.onload = () => {
        const anchor = link.cloneNode(false);
        anchor.tabIndex = -1;
        anchor.append(img);
        picture.replaceChildren(anchor);
        picture.removeAttribute('aria-hidden');
        showNotice();
      };
      img.src = image.url;
    }
  };

  const load = batch => {
    if (requested.has(batch)) return;
    requested.add(batch);
    queue = queue.then(async () => {
      if (stopped) return;
      const response = await fetch(`/api/amazon-images?batch=${batch}`);
      if (!response.ok) { stopped = true; return; }
      const { images } = await response.json();
      for (const [asin, image] of Object.entries(images)) swap(asin, image);
    }).catch(() => { stopped = true; });
  };

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const link = entry.target.querySelector('h3 a[href*="amazon.com/dp/"]');
      load(Math.floor(asins.indexOf(link.href.match(/\/dp\/([A-Z0-9]{10})/)[1]) / 10));
    }
  }, { rootMargin: '200px' });
  for (const list of cards.values()) for (const { card } of list) observer.observe(card);
})();

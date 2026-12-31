(function (root) {
  const shelfPages = new Set([
    'reserve-shelf.html', 'reserve-shelf-image-credits.html', 'single-malt-scotch.html',
    'best-bourbons.html', 'best-wines.html', 'best-beers.html', 'wineries.html'
  ]);

  function isShelfUpdate(url, title) {
    const page = typeof url === 'string' ? url.split('#')[0].toLowerCase() : '';
    return shelfPages.has(page) || (typeof title === 'string' && /\b(?:reserve|top) shelf\b/i.test(title));
  }

  // Personal, non-cybersecurity pages. The radar lists them in a separate note below the cyber cards.
  const offScreenPages = new Set([
    'beyond-the-screen.html', 'my-picks.html', 'anniversary-restaurants.html', 'bbq.html', 'bed-and-breakfasts.html', 'coffee.html',
    'edc.html', 'emergency-preparedness.html', 'exercise.html', 'exercise-sheets.html', 'heritage.html',
    'heritage-care.html', 'hiking-out-west.html', 'lehigh-valley-restaurants.html', 'life-hacks.html', 'local-hiking.html',
    'motorcycles.html', 'out-of-area-restaurants.html', 'pa-weekend-trips.html', 'philadelphia-restaurants.html',
    'theft-checklists.html'
  ]);

  function isOffScreenUpdate(url, title) {
    const page = typeof url === 'string' ? url.split('#')[0].toLowerCase() : '';
    return offScreenPages.has(page) || /^garden(?:-[a-z0-9-]+)?\.html$/.test(page) ||
      (typeof title === 'string' && /\| (?:beyond the screen|my garden)\b/i.test(title));
  }

  const policy = { isShelfUpdate, isOffScreenUpdate };
  if (typeof module !== 'undefined' && module.exports) module.exports = policy;
  else root.recentUpdatePolicy = policy;
})(typeof globalThis !== 'undefined' ? globalThis : this);

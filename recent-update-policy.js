(function (root) {
  const shelfPages = new Set([
    'reserve-shelf.html', 'reserve-shelf-image-credits.html', 'single-malt-scotch.html',
    'best-bourbons.html', 'best-wines.html', 'best-beers.html', 'wineries.html'
  ]);

  function isShelfUpdate(url, title) {
    const page = typeof url === 'string' ? url.split('#')[0].toLowerCase() : '';
    return shelfPages.has(page) || (typeof title === 'string' && /\b(?:reserve|top) shelf\b/i.test(title));
  }

  const policy = { isShelfUpdate };
  if (typeof module !== 'undefined' && module.exports) module.exports = policy;
  else root.recentUpdatePolicy = policy;
})(typeof globalThis !== 'undefined' ? globalThis : this);

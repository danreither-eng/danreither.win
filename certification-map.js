(() => {
  const openBranch = id => {
    if (!id.startsWith('cert-branch-')) return;
    const branch = document.getElementById(id);
    if (branch && branch.tagName === 'DETAILS') branch.open = true;
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#cert-branch-"]');
    if (link) openBranch(link.getAttribute('href').slice(1));
  });
  window.addEventListener('hashchange', () => openBranch(location.hash.slice(1)));
  openBranch(location.hash.slice(1));
})();

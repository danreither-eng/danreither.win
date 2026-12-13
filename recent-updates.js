(() => {
  const list = document.getElementById('recent-updates-list');
  const status = document.getElementById('recent-updates-status');
  const more = document.getElementById('recent-updates-more');
  fetch('recent-updates.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data.updates) || !Number.isFinite(Date.parse(data.generatedAt))) throw new Error('Invalid update data');
      const now = Date.now();
      const recent = data.updates.filter(item => {
        const time = Date.parse(item.date);
        return typeof item.title === 'string' && typeof item.description === 'string' &&
          typeof item.url === 'string' && /^[a-z0-9][a-z0-9._/-]*\.html(?:#[a-z0-9-]+)?$/i.test(item.url) &&
          !item.url.split('/').includes('..') && Number.isFinite(time) &&
          time <= now + 60000 && time >= now - 7 * 24 * 60 * 60 * 1000;
      }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date) ||
        Number(a.url.startsWith('cert-')) - Number(b.url.startsWith('cert-')) || a.title.localeCompare(b.title));
      list.replaceChildren();
      recent.forEach((item, index) => {
        const li = document.createElement('li');
        if (index >= 8) li.hidden = true;
        const a = document.createElement('a');
        a.href = item.url;
        a.textContent = item.title;
        const time = document.createElement('time');
        time.dateTime = item.date;
        time.textContent = new Date(item.date).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' });
        const detail = document.createElement('span');
        detail.textContent = item.description;
        li.append(a, time, detail);
        list.appendChild(li);
      });
      more.hidden = recent.length <= 8;
      more.setAttribute('aria-expanded', 'false');
      more.onclick = () => {
        const expanded = more.getAttribute('aria-expanded') === 'true';
        [...list.children].forEach((item, index) => { item.hidden = expanded && index >= 8; });
        more.setAttribute('aria-expanded', String(!expanded));
        more.textContent = expanded ? 'Show all updates' : 'Show fewer updates';
      };
      const stale = now - Date.parse(data.generatedAt) > 48 * 60 * 60 * 1000;
      status.textContent = (recent.length ? 'Pages added or updated in the last seven days.' : 'No updates in the last seven days.') +
        (stale ? ' Update information may be stale; the automatic refresh needs attention.' : '');
    })
    .catch(error => {
      status.textContent = `Recent updates are temporarily unavailable (${error.message}).`;
    });
})();

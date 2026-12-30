(() => {
  const list = document.getElementById('recent-updates-list');
  const status = document.getElementById('recent-updates-status');
  const more = document.getElementById('recent-updates-more');
  const offScreen = document.getElementById('recent-updates-offscreen');
  const offScreenLinks = document.getElementById('recent-updates-offscreen-links');
  const visibleCount = 6;
  const safeImage = value => typeof value === 'string' &&
    /^[a-z0-9][a-z0-9._/-]*\.(?:jpg|jpeg|png|webp)$/i.test(value) && !value.split('/').includes('..');
  const summaries = {
    'certification-pathways.html': ['Career pathways', 'Find your direction and explore credentials for the work you want to do.'],
    'emergency-preparedness.html': ['Everyday readiness', 'Practical ideas to help your household feel prepared and connected.'],
    'cyber-events.html': ['Community connections', 'Discover cybersecurity events and people in the Philadelphia region.'],
    'index.html': ['Around the hub', 'Explore the latest additions and ideas across CyberPro Hub.'],
    'index.html#update-radar': ['A better visit', 'Find your way around the hub and discover resources more easily.']
  };
  fetch('recent-updates.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data.updates) || !Number.isFinite(Date.parse(data.generatedAt))) throw new Error('Invalid update data');
      const now = Date.now();
      const usable = item => {
        const time = Date.parse(item.date);
        return typeof item.title === 'string' && typeof item.description === 'string' &&
          typeof item.url === 'string' && /^[a-z0-9][a-z0-9._/-]*\.html(?:#[a-z0-9-]+)?$/i.test(item.url) &&
          !window.recentUpdatePolicy.isShelfUpdate(item.url, item.title) &&
          !item.url.split('/').includes('..') && Number.isFinite(time) &&
          time <= now + 60000;
      };
      const newestFirst = (a, b) => Date.parse(b.date) - Date.parse(a.date) ||
        Number(a.url.startsWith('cert-')) - Number(b.url.startsWith('cert-')) || a.title.localeCompare(b.title);
      const isOffScreen = item => window.recentUpdatePolicy.isOffScreenUpdate(item.url, item.title);
      const inLastWeek = item => Date.parse(item.date) >= now - 7 * 24 * 60 * 60 * 1000;
      const all = data.updates.filter(usable).sort(newestFirst);
      // Cybersecurity pages get the cards; personal pages go in the short note below them.
      const dated = all.filter(item => !isOffScreen(item));
      const thisWeek = dated.filter(inLastWeek);
      // In a quiet week, show the most recent older updates instead of an empty section.
      const older = [...dated, ...(Array.isArray(data.latest) ? data.latest.filter(usable).filter(item => !isOffScreen(item)) : [])]
        .sort(newestFirst).slice(0, visibleCount);
      const recent = thisWeek.length ? thisWeek : older;
      const guides = recent.filter(item => item.url.startsWith('cert-'));
      const cards = recent.filter(item => !item.url.startsWith('cert-')).map(item => ({ ...item }));
      if (guides.length) {
        let group = cards.find(item => item.url === 'certification-pathways.html');
        if (!group) {
          group = { ...guides[0], title: 'Certification Career Pathways', url: 'certification-pathways.html' };
          cards.push(group);
        }
        group.guides = guides;
        if (Date.parse(guides[0].date) > Date.parse(group.date)) group.date = guides[0].date;
      }
      cards.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.title.localeCompare(b.title));
      list.replaceChildren();
      cards.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'radar-card';
        if (index >= visibleCount) li.hidden = true;
        const a = document.createElement('a');
        a.className = 'radar-card-link';
        a.href = item.url;
        if (safeImage(item.image)) {
          const image = document.createElement('img');
          image.src = item.image;
          image.alt = '';
          image.loading = 'lazy';
          image.decoding = 'async';
          image.width = 480;
          image.height = 270;
          a.appendChild(image);
        } else {
          const placeholder = document.createElement('span');
          placeholder.className = 'radar-image-fallback';
          placeholder.setAttribute('aria-hidden', 'true');
          placeholder.textContent = 'CyberPro Hub';
          a.appendChild(placeholder);
        }
        const content = document.createElement('span');
        content.className = 'radar-card-content';
        const [category, description] = summaries[item.url] || ['Recently refreshed', 'Explore what is new in this part of the hub.'];
        const eyebrow = document.createElement('span');
        eyebrow.className = 'radar-card-eyebrow';
        eyebrow.textContent = category;
        const title = document.createElement('strong');
        title.textContent = item.title.replace(' | Seasoned Practitioner Resources', '');
        const descriptionNode = document.createElement('span');
        descriptionNode.className = 'radar-card-description';
        descriptionNode.textContent = description;
        const meta = document.createElement('span');
        meta.className = 'radar-card-meta';
        const action = document.createElement('span');
        action.textContent = 'Explore →';
        meta.appendChild(action);
        content.append(eyebrow, title, descriptionNode, meta);
        a.appendChild(content);
        li.appendChild(a);
        if (item.guides) {
          const details = document.createElement('details');
          details.className = 'radar-guide-list';
          const summary = document.createElement('summary');
          summary.textContent = `Browse ${item.guides.length} updated credential guides`;
          const guidesList = document.createElement('ul');
          for (const guide of item.guides) {
            const guideItem = document.createElement('li');
            const guideLink = document.createElement('a');
            guideLink.href = guide.url;
            guideLink.textContent = guide.title.replace(/ Credential Guide$/i, '');
            guideItem.appendChild(guideLink);
            guidesList.appendChild(guideItem);
          }
          details.append(summary, guidesList);
          li.appendChild(details);
        }
        list.appendChild(li);
      });
      more.hidden = cards.length <= visibleCount;
      more.setAttribute('aria-expanded', 'false');
      more.onclick = () => {
        const expanded = more.getAttribute('aria-expanded') === 'true';
        [...list.children].forEach((item, index) => { item.hidden = expanded && index >= visibleCount; });
        more.setAttribute('aria-expanded', String(!expanded));
        more.textContent = expanded ? 'Show more updates' : 'Show fewer updates';
      };
      more.textContent = 'Show more updates';
      const personal = all.filter(item => isOffScreen(item) && inLastWeek(item) && item.url !== 'beyond-the-screen.html')
        .slice(0, visibleCount);
      offScreenLinks.replaceChildren();
      for (const item of personal) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.url;
        link.textContent = item.title.replace(/ \| .*$/, '');
        li.appendChild(link);
        offScreenLinks.appendChild(li);
      }
      offScreen.hidden = !personal.length;
      const stale = now - Date.parse(data.generatedAt) > 48 * 60 * 60 * 1000;
      status.textContent = (thisWeek.length ? `${thisWeek.length} ${thisWeek.length === 1 ? 'cybersecurity page' : 'cybersecurity pages'} updated in the last seven days.` :
        recent.length ? 'No new cybersecurity updates in the last seven days. Here are the most recent updates.' : 'No recent updates. Please check back soon.') +
        (stale ? ' Update information may be stale; the automatic refresh needs attention.' : '');
    })
    .catch(error => {
      status.textContent = `Recent updates are temporarily unavailable (${error.message}).`;
    });
})();

// Shared, keyboard-accessible site navigation.
(function () {
  const header = document.querySelector('.site-header .header-inner');
  if (!header) return;

  const groups = [
    ['Start here', [
      ['Main Hub', 'index.html'],
      ['About Dan: Leadership & Writing', 'about-dan.html'],
      ['Signal Boost', 'signal-boost.html']
    ]],
    ['Security topics & leadership', [
      ['Security Essentials', 'security-essentials.html'],
      ['Threat Actor Guide', 'threat-actors.html'],
      ['AI Resources', 'ai-resources.html'],
      ['Quantum Computing & Cybersecurity', 'quantum-computing.html'],
      ['Cybersecurity Leadership & Mentoring', 'cyber-leadership.html'],
      ['CISO Mind Map', 'ciso-mind-map.html']
    ]],
    ['Cyber defense', [
      ['Blue Team Field Guide', 'blue-team-field-guide.html'],
      ['Red Team & Penetration Testing', 'red-team-field-guide.html'],
      ['Vulnerability Management', 'vulnerability-management.html'],
      ['SaaS & Identity Security', 'saas-identity-security.html'],
      ['Email Security & Payment Fraud', 'email-security.html'],
      ['Ransomware Readiness & Recovery', 'ransomware-readiness.html'],
      ['Digital Forensics & Response', 'digital-forensics.html'],
      ['Cybersecurity Tabletop Exercises', 'cyber-tabletop.html'],
      ['Healthcare Cybersecurity', 'healthcare-cybersecurity.html'],
      ['2027 Security Deadlines', 'security-deadlines-2027.html']
    ]],
    ['Careers & learning', [
      ['Students Start Here', 'students-start-here.html'],
      ['Career Launchpad', 'career-resources.html'],
      ['CyberPathways', 'cyberpathways.html'],
      ['Certification Career Pathways', 'certification-pathways.html'],
      ['GRC Career Path', 'career-grc.html'],
      ['Identity & Access Career Path', 'career-iam.html'],
      ['Networking & Network Security Path', 'career-network-security.html'],
      ['Cyber Events Calendar', 'cyber-events.html']
    ]],
    ['Home technology', [
      ['Everyday Tech Safety', 'home-cyber-command.html'],
      ['Family Tech Safety Guide', 'household-cyber-handbook.html'],
      ['Digital Privacy', 'digital-privacy.html'],
      ['Homelab', 'homelab.html'],
      ['Resilient Homelab & Backups', 'homelab-resilience.html'],
      ['Computer & Internet Flashback', 'home-cyber-command.html#flashback']
    ]],
    ['Beyond the screen', [
      ['Beyond the Screen', 'beyond-the-screen.html']
    ], [
      ['Restaurants, coffee & BBQ', [
        ['Lehigh Valley Restaurants', 'lehigh-valley-restaurants.html'],
        ['Lehigh Valley Breakfast & Brunch', 'lehigh-valley-restaurants.html#breakfast'],
        ['Philadelphia Restaurants', 'philadelphia-restaurants.html'],
        ['Out-of-the-Area Restaurants', 'out-of-area-restaurants.html'],
        ['Special Event Restaurants', 'anniversary-restaurants.html'],
        ['Coffee', 'coffee.html'],
        ['BBQ & Outdoor Cooking', 'bbq.html']
      ]],
      ['The Reserve Shelf', [
        ['The Reserve Shelf', 'reserve-shelf.html'],
        ['Single Malt Scotch', 'single-malt-scotch.html'],
        ['Best Bourbons', 'best-bourbons.html'],
        ['Best Wines', 'best-wines.html'],
        ['Wineries', 'wineries.html'],
        ['Best Beers', 'best-beers.html'],
        ['Reserve Shelf Image Credits', 'reserve-shelf-image-credits.html']
      ]],
      ['Garden & kitchen', [
        ['My Garden', 'garden.html'],
        ['Growing Large Garlic', 'garden-garlic.html'],
        ['Drip Irrigation', 'garden-drip-irrigation.html'],
        ['Hot Peppers', 'garden-hot-peppers.html'],
        ['Garden-to-Table Recipes', 'garden-to-table.html'],
        ['Home Canning', 'garden-canning.html']
      ]],
      ['Outdoors & travel', [
        ['Lehigh Valley & Nearby Hiking', 'local-hiking.html'],
        ['Hiking Out West', 'hiking-out-west.html'],
        ['Pennsylvania Weekend Itineraries', 'pa-weekend-trips.html'],
        ['Bed & Breakfast Getaways', 'bed-and-breakfasts.html'],
        ['Motorcycles', 'motorcycles.html'],
          ['Motorcycle Carry List', 'motorcycle-carry-list.html']
      ]],
      ['Fitness, gear & preparedness', [
        ['Exercise & Movement', 'exercise.html'],
        ['Printable Exercise Sheets', 'exercise-sheets.html'],
        ['Life Hacks', 'life-hacks.html'],
        ['Emergency Preparedness', 'emergency-preparedness.html'],
        ['Theft Checklists', 'theft-checklists.html'],
        ['Everyday Carry', 'edc.html'],
        ['Worth Bringing Home', 'amazon-finds.html'],
        ['Heritage Goods', 'heritage.html'],
        ['Heritage Goods Care & Repair', 'heritage-care.html']
      ]]
    ]]
  ];

  const menu = document.createElement('details');
  menu.className = 'site-nav-menu';
  const summary = document.createElement('summary');
  summary.textContent = 'Guide';
  const panel = document.createElement('nav');
  panel.className = 'site-nav-panel';
  panel.setAttribute('aria-label', 'Site navigation');

  const localLinks = [
    ...header.querySelectorAll('.main-nav a, .home-header-links a, .header-resource-icons a, a.garden-link')
  ];
  if (localLinks.length) {
    const local = document.createElement('section');
    local.className = 'site-nav-local';
    const heading = document.createElement('h2');
    heading.textContent = 'This page';
    local.appendChild(heading);
    const list = document.createElement('div');
    list.className = 'site-nav-links';
    localLinks.forEach((source) => {
      const link = document.createElement('a');
      link.href = source.getAttribute('href');
      link.textContent = source.textContent.trim() || source.getAttribute('aria-label') || source.title;
      if (source.getAttribute('aria-current')) link.setAttribute('aria-current', source.getAttribute('aria-current'));
      list.appendChild(link);
    });
    local.appendChild(list);
    panel.appendChild(local);
  }

  const directoryHeading = document.createElement('h2');
  directoryHeading.textContent = 'All pages';
  panel.appendChild(directoryHeading);
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  function buildGroup([label, links, subgroups = []]) {
    const group = document.createElement('details');
    group.className = 'site-nav-group';
    const groupSummary = document.createElement('summary');
    groupSummary.textContent = label;
    const list = document.createElement('div');
    list.className = 'site-nav-links';
    links.forEach(([text, href]) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = text;
      const page = href.split('#')[0];
      if (!href.includes('#') && (page === currentPage || page.replace(/\.html$/, '') === currentPage)) {
        link.setAttribute('aria-current', 'page');
      }
      list.appendChild(link);
    });
    group.append(groupSummary, list);
    subgroups.forEach(subgroup => {
      const nested = buildGroup(subgroup);
      nested.classList.add('site-nav-subgroup');
      group.appendChild(nested);
    });
    return group;
  }
  groups.forEach(entry => panel.appendChild(buildGroup(entry)));
  menu.append(summary, panel);
  const themeToggle = header.querySelector('.theme-toggle');
  if (themeToggle) {
    const themeControls = document.createElement('div');
    themeControls.className = 'site-nav-theme';
    const themeLabel = document.createElement('span');
    themeLabel.textContent = 'Change theme';
    themeControls.append(themeLabel, themeToggle);
    panel.appendChild(themeControls);
  }
  const logo = header.querySelector('.logo');
  if (logo) logo.href = 'index.html';
  header.insertBefore(menu, header.firstChild);
  const search = document.createElement('details');
  search.className = 'site-search';
  const searchSummary = document.createElement('summary');
  searchSummary.textContent = 'Search';
  const searchPanel = document.createElement('div');
  searchPanel.className = 'site-search-panel';
  const label = document.createElement('label');
  label.htmlFor = 'siteSearchInput';
  label.textContent = 'Search the site';
  const input = document.createElement('input');
  input.id = 'siteSearchInput';
  input.type = 'search';
  input.placeholder = 'Search pages and resources';
  input.autocomplete = 'off';
  const status = document.createElement('p');
  status.className = 'site-search-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Search page titles and content.';
  const results = document.createElement('ul');
  results.className = 'site-search-results';
  searchPanel.append(label, input, status, results);
  search.append(searchSummary, searchPanel);
  header.appendChild(search);
  const quickLinks = document.createElement('nav');
  quickLinks.className = 'site-quick-links';
  quickLinks.setAttribute('aria-label', 'Popular pages');
  [
    ['CyberPathways', 'cyberpathways.html'],
    ['Career Launchpad', 'career-resources.html'],
    ['CISO Mind Map', 'ciso-mind-map.html'],
    ['Emergency Prep', 'emergency-preparedness.html'],
    ['Events', 'cyber-events.html'],
    ['Red Team Guide', 'red-team-field-guide.html'],
    ['Blue Team Guide', 'blue-team-field-guide.html'],
    ['Worth Bringing Home', 'amazon-finds.html']
  ].forEach(([label, href]) => {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    if (href.replace(/\.html$/, '') === currentPage || href === `${currentPage}.html`) {
      link.setAttribute('aria-current', 'page');
    }
    quickLinks.appendChild(link);
  });
  header.appendChild(quickLinks);

  let searchIndex;
  let searchIndexRequest;
  let searchTimer;
  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (!searchIndexRequest) {
      status.textContent = 'Loading site search...';
      searchIndexRequest = fetch('site-search-index.json', {cache: 'no-cache'})
        .then(response => {
          if (!response.ok) throw new Error('Search index unavailable');
          return response.json();
        })
        .then(pages => {
          if (!Array.isArray(pages) || !pages.every(page =>
            typeof page.url === 'string' && /^[a-z0-9-]+\.html$/.test(page.url) &&
            typeof page.title === 'string' && typeof page.text === 'string')) {
            throw new Error('Invalid search index');
          }
          searchIndex = pages.map(page => ({
            ...page, searchable: (page.title + ' ' + page.text).toLocaleLowerCase()
          }));
          return searchIndex;
        })
        .catch(error => {
          searchIndexRequest = null;
          throw error;
        });
    }
    return searchIndexRequest;
  }
  function updateSearch() {
    const query = input.value.trim().toLocaleLowerCase();
    results.replaceChildren();
    if (!query) {
      status.textContent = 'Search page titles and content.';
      return;
    }
    if (!searchIndex) {
      loadSearchIndex().then(updateSearch).catch(() => {
        status.textContent = 'Search could not load. Close and reopen Search to try again.';
      });
      return;
    }
    const words = query.split(/\s+/).filter(Boolean);
    const matches = searchIndex.filter(page => words.every(word => page.searchable.includes(word)))
      .map(page => {
        const title = page.title.toLocaleLowerCase();
        const body = page.text.toLocaleLowerCase();
        const position = body.indexOf(words.find(word => body.includes(word)) || '');
        const start = Math.max(0, position - 65);
        const excerpt = (start ? '...' : '') + page.text.slice(start, start + 180) +
          (start + 180 < page.text.length ? '...' : '');
        return {page, excerpt, rank: words.reduce((score, word) => score + (title.includes(word) ? 2 : 0), 0)};
      })
      .sort((a, b) => b.rank - a.rank || a.page.title.localeCompare(b.page.title));
    status.textContent = matches.length
      ? `${matches.length} page${matches.length === 1 ? '' : 's'} found${matches.length > 12 ? '; showing the first 12' : ''}.`
      : 'No matching pages. Try different keywords.';
    matches.slice(0, 12).forEach(({page, excerpt}) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = page.url;
      link.textContent = page.title;
      const description = document.createElement('p');
      description.textContent = excerpt;
      item.append(link, description);
      results.appendChild(item);
    });
  }
  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(updateSearch, 150);
  });
  search.addEventListener('toggle', () => {
    if (!search.open) return;
    menu.open = false;
    input.focus();
    loadSearchIndex().then(updateSearch).catch(() => {
      status.textContent = 'Search could not load. Close and reopen Search to try again.';
    });
  });
  menu.addEventListener('toggle', () => {
    if (menu.open) search.open = false;
  });
  document.body.classList.add('site-nav-ready');
  panel.addEventListener('click', (event) => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) menu.open = false;
    if (!search.contains(event.target)) search.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (search.open) {
        search.open = false;
        searchSummary.focus();
      } else if (menu.open) {
        menu.open = false;
        summary.focus();
      }
    }
  });
}());

// Theme toggle + simple enhancements
(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const stored = localStorage.getItem('cyberpro-theme');
  const emailContact = document.getElementById('emailContact');
  const emailAddressElement = document.getElementById('emailAddress');

  if (emailContact && emailAddressElement) {
    const emailAddress = ['DanReither', '@Gmail', '.com'].join('');
    emailContact.href = `mailto:${emailAddress}`;
    emailAddressElement.textContent = emailAddress;
  }

  if (stored === 'light') {
    root.setAttribute('data-theme', 'light');
    if (toggle) toggle.textContent = '☀️';
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      const isLight = root.getAttribute('data-theme') === 'light';
      if (isLight) {
        root.removeAttribute('data-theme');
        localStorage.setItem('cyberpro-theme', 'dark');
        toggle.textContent = '🌙';
      } else {
        root.setAttribute('data-theme', 'light');
        localStorage.setItem('cyberpro-theme', 'light');
        toggle.textContent = '☀️';
      }
    });
  }

  const dailyReadButton = document.getElementById('dailyReadButton');
  if (dailyReadButton) {
    const intelSources = [
      ['Podcast', 'SANS Internet Storm Center', 'Daily StormCast audio briefing', 'https://isc.sans.edu/podcast.html'],
      ['Threat Intel', 'CTI Watch', 'Aggregated feed from 28 CTI sources', 'https://ctiwatch.com/articles'],
      ['News', 'TechCrunch Security', 'Security stories from the tech press', 'https://techcrunch.com/category/security/'],
      ['Briefing', 'The CyberWire', 'Daily industry news briefing', 'https://thecyberwire.com/'],
      ['News', 'Cyber Kendra', 'Vulnerabilities and threat news', 'https://www.cyberkendra.com/'],
      ['News', 'Daily Security Review', 'Ransomware, hacks and safety tips', 'https://dailysecurityreview.com/'],
      ['Threat Intel', 'StratQuad Daily Brief', 'Weekday CTI brief with severity ratings, vuln developments and UK/NCSC coverage', 'https://stratquad.co.uk/news'],
      ['Threat Intel', 'CyberNetSec.io Publications', 'Daily threat-intel article collections', 'https://cyber.netsecops.io/publications/'],
      ['Briefing', 'Decryption Digest', 'Priority threat briefing for SOC leads and responders', 'https://www.decryptiondigest.com/'],
      ['Newsletter', 'The it-learn Brief', 'Technical weekday newsletter with recent issues', 'https://blog.it-learn.io/newsletter/']
    ];
    const dailyReadSources = intelSources.map((source) => source[3]);

    const intelBoard = document.getElementById('intelBoard');
    if (intelBoard) {
      const cardsBySite = new Map();
      intelSources.forEach(([tag, name, blurb, url]) => {
        const card = document.createElement('a');
        card.className = 'intel-card';
        card.href = url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const tagEl = document.createElement('span');
        tagEl.className = 'intel-tag';
        tagEl.textContent = tag;
        const nameEl = document.createElement('strong');
        nameEl.textContent = name;
        const blurbEl = document.createElement('span');
        blurbEl.className = 'intel-blurb';
        blurbEl.textContent = blurb;

        card.append(tagEl, nameEl, blurbEl);
        intelBoard.appendChild(card);
        cardsBySite.set(url, { card, blurbEl });
      });

      fetch('https://intel-feed.j6f4q6fhs9.workers.dev/')
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error('feed unavailable'))))
        .then((data) => {
          Object.entries(data.items || {}).forEach(([site, latest]) => {
            const entry = cardsBySite.get(site);
            if (!entry || !/^https:\/\//.test(latest.link)) return;
            entry.card.href = latest.link;
            entry.blurbEl.textContent = latest.title;
            entry.blurbEl.classList.add('intel-latest');
            if (latest.date) {
              const age = document.createElement('span');
              age.className = 'intel-date';
              age.textContent = new Date(latest.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
              entry.card.appendChild(age);
            }
          });
        })
        .catch(() => {});
    }

    dailyReadButton.addEventListener('click', () => {
      const blockedSources = [];

      for (const url of dailyReadSources) {
        const tab = window.open(url, '_blank');
        if (tab) {
          tab.opener = null;
        } else {
          blockedSources.push(url);
        }
      }

      const status = document.getElementById('dailyReadStatus');
      const fallback = document.getElementById('dailyReadFallback');
      const fallbackLinks = fallback?.querySelector('.daily-read-fallback-links');
      if (fallback && fallbackLinks) {
        fallbackLinks.replaceChildren();
        fallback.hidden = blockedSources.length === 0;
        blockedSources.forEach((url) => {
          const link = document.createElement('a');
          link.href = url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = new URL(url).hostname.replace(/^www\./, '');
          fallbackLinks.appendChild(link);
        });
      }

      if (status) {
        status.textContent = blockedSources.length
          ? `Enable pop-ups to launch all ${dailyReadSources.length} links at once.`
          : `${dailyReadSources.length} links launched.`;
      }
    });
  }

  const weeklyPicks = [
    {
      title: 'SANS Internet StormCast',
      image: 'podcast-isc-icon.png',
      description: 'Short daily audio on significant vulnerabilities, malware, exploitation, and security developments.',
      format: 'Daily podcast · Technical · Free',
      links: [
        ['Listen to StormCast', 'https://isc.sans.edu/podcast.html'],
        ["Today's briefing", 'https://isc.sans.edu/today.html']
      ]
    },
    {
      title: 'SANS NewsBites',
      image: 'reference-sans.png',
      description: 'Expert-annotated security news for a broad view beyond technical indicators. SANS also publishes the weekly @RISK vulnerability brief.',
      format: 'Twice weekly · Executive-friendly · Free',
      links: [['Subscribe to SANS newsletters', 'https://www.sans.org/newsletters/']]
    },
    {
      title: 'CyberWire Daily',
      image: 'podcast-cyberwire-icon.png',
      description: 'A polished weekday briefing on attacks, threat actors, policy, research, and the cybersecurity industry.',
      format: 'Weekday podcast and news briefing',
      links: [
        ['Read the daily briefing', 'https://thecyberwire.com/newsletters/daily-briefing'],
        ['Listen to the podcast', 'https://thecyberwire.com/podcasts/daily-podcast/']
      ]
    },
    {
      title: 'CISA Cybersecurity Advisories',
      image: 'reference-cisa.png',
      description: 'Authoritative alerts on significant threats, exploited vulnerabilities, and recommended defensive actions.',
      format: 'Advisories and alerts · Official U.S. source',
      links: [['Browse CISA advisories', 'https://www.cisa.gov/news-events/cybersecurity-advisories']]
    },
    {
      title: 'BleepingComputer',
      image: 'news-bleepingcomputer.png',
      description: 'Fast-moving coverage of ransomware, breaches, exploited vulnerabilities, and security-product issues.',
      format: 'Frequently updated · Practitioner-friendly',
      links: [['Read BleepingComputer', 'https://www.bleepingcomputer.com/']]
    },
    {
      title: 'tl;dr sec',
      image: 'feed-tldrsec.png',
      description: 'High-signal security research, tools, talks, and technical write-ups across AppSec, cloud, detection, and AI security.',
      format: 'Weekly email · Free',
      links: [['Subscribe to tl;dr sec', 'https://tldrsec.com/subscribe']]
    },
    {
      title: 'Krebs on Security',
      image: 'news-krebs-security.png',
      description: 'Investigative reporting on cybercrime, fraud, criminal infrastructure, and data breaches.',
      format: 'Investigative articles · Free',
      links: [['Read Krebs on Security', 'https://krebsonsecurity.com/']]
    }
  ];
  const weeklyPicksContainer = document.getElementById('weeklyPicks');
  if (weeklyPicksContainer) {
    const weekNumber = Math.floor((Date.now() - Date.UTC(2026, 0, 5)) / (7 * 24 * 60 * 60 * 1000));
    const firstPick = ((weekNumber % weeklyPicks.length) + weeklyPicks.length) % weeklyPicks.length;
    for (let offset = 0; offset < 3; offset += 1) {
      const pick = weeklyPicks[(firstPick + offset) % weeklyPicks.length];
      const card = document.createElement('article');
      card.className = 'card weekly-pick';
      const image = document.createElement('img');
      image.className = 'weekly-pick-logo';
      image.src = pick.image;
      image.alt = `${pick.title} logo`;
      image.loading = 'lazy';
      image.decoding = 'async';
      const imageLink = document.createElement('a');
      imageLink.href = pick.links[0][1];
      imageLink.target = '_blank';
      imageLink.rel = 'noopener noreferrer';
      imageLink.setAttribute('aria-label', pick.links[0][0]);
      imageLink.appendChild(image);
      const format = document.createElement('p');
      format.className = 'weekly-pick-format';
      format.textContent = pick.format;
      const title = document.createElement('h3');
      title.textContent = pick.title;
      const description = document.createElement('p');
      description.textContent = pick.description;
      const links = document.createElement('div');
      links.className = 'weekly-pick-links';
      pick.links.forEach(([label, url]) => {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        links.appendChild(link);
      });
      card.append(imageLink, format, title, description, links);
      weeklyPicksContainer.appendChild(card);
    }
  }

  const searchInput = document.getElementById('resourceSearch');
  const categorySelect = document.getElementById('resourceCategory');
  const searchStatus = document.getElementById('resourceSearchStatus');
  const clearSearchButton = document.getElementById('clearResourceSearch');
  const filterableItems = Array.from(document.querySelectorAll(
    '#fresh-resources .fresh-resource, #news .card, #feeds .link-list li, #experts .expert-card, #podcasts .podcast-card, #xaccounts .account-chip, #reddit .card, #tools .link-list li, #philly-groups .local-card, #philly-events .local-card'
  ));

  function filterResources() {
    const query = searchInput?.value.trim().toLocaleLowerCase() || '';
    const category = categorySelect?.value || 'all';
    let visibleCount = 0;

    filterableItems.forEach((item) => {
      const section = item.closest('section[id]');
      const categoryMatches = category === 'all' || section?.id === category;
      const textMatches = !query || item.textContent.toLocaleLowerCase().includes(query);
      item.hidden = !(categoryMatches && textMatches);
      if (!item.hidden) visibleCount += 1;
    });

    document.querySelectorAll('#feeds .link-list, #tools .link-list').forEach((list) => {
      list.hidden = !Array.from(list.querySelectorAll('li')).some((item) => !item.hidden);
    });
    document.querySelectorAll('#feeds .two-col, #tools .two-col').forEach((columns) => {
      columns.hidden = !Array.from(columns.querySelectorAll('.link-list')).some((list) => !list.hidden);
    });
    document.querySelectorAll('#tools details.resource-category').forEach((details) => {
      const hasVisibleItem = Array.from(details.querySelectorAll('.link-list li')).some((item) => !item.hidden);
      details.open = (category === 'tools' && !query) || (Boolean(query) && hasVisibleItem);
    });

    if (searchStatus) {
      searchStatus.textContent = query || category !== 'all'
        ? `${visibleCount} ${visibleCount === 1 ? 'resource' : 'resources'} found.`
        : 'Search the full directory.';
    }
  }

  document.querySelectorAll('#tools h3.subsection-title').forEach((heading) => {
    const details = document.createElement('details');
    details.className = 'resource-category';
    const summary = document.createElement('summary');
    summary.className = heading.className;
    summary.textContent = heading.textContent;
    heading.replaceWith(details);
    details.appendChild(summary);

    let content = details.nextElementSibling;
    while (content && !content.matches('h3.subsection-title')) {
      const next = content.nextElementSibling;
      details.appendChild(content);
      content = next;
    }
  });

  searchInput?.addEventListener('input', filterResources);
  categorySelect?.addEventListener('change', filterResources);
  clearSearchButton?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (categorySelect) categorySelect.value = 'all';
    filterResources();
    searchInput?.focus();
  });

  const backToTop = document.getElementById('backToTop');
  function updateBackToTop() {
    if (backToTop) backToTop.hidden = window.scrollY < 500;
  }
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();

  // Smooth active nav highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.main-nav a');

  function updateActiveNav() {
    const scrollY = window.scrollY + 100;
    let current = '';
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop) current = sec.getAttribute('id');
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();
})();

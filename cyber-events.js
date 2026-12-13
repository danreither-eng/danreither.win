(() => {
  const year = 2027;
  const days = document.getElementById('calendar-days');
  const monthHeading = document.getElementById('calendar-month');
  const caption = document.getElementById('calendar-caption');
  const listHeading = document.getElementById('event-list-heading');
  const list = document.getElementById('events-list');
  const yearList = document.getElementById('events-year-list');
  const status = document.getElementById('events-status');
  const previous = document.getElementById('previous-month');
  const next = document.getElementById('next-month');
  const now = new Date();
  let month = now.getFullYear() === year ? now.getMonth() : 0;
  let events = [];
  const validDate = date => {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
  };
  const safeUrl = value => {
    try { return typeof value === 'string' && !/[\u0000-\u001f\u007f]/.test(value) && new URL(value).protocol === 'https:'; } catch { return false; }
  };
  const readable = date => new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(`${date}T00:00:00Z`));
  const dateRange = event => event.start === event.end
    ? readable(event.start) : `${readable(event.start)} – ${readable(event.end)}`;
  const escapeIcs = text => String(text).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/,/g, '\\,').replace(/;/g, '\\;');
  function foldIcs(line) {
    const encoder = new TextEncoder();
    const chunks = [];
    let chunk = '';
    let length = 0;
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (length + size > 75) {
        chunks.push(chunk);
        chunk = ' ';
        length = 1;
      }
      chunk += character;
      length += size;
    }
    chunks.push(chunk);
    return chunks.join('\r\n');
  }

  function downloadEvent(event) {
    const end = new Date(`${event.end}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CyberPro Hub//Cyber Events//EN',
      'BEGIN:VEVENT', `UID:${escapeIcs(event.id)}@danreither.win`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')}`,
      `DTSTART;VALUE=DATE:${event.start.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replace(/-/g, '')}`,
      `SUMMARY:${escapeIcs(event.title)}`, `LOCATION:${escapeIcs(event.location)}`,
      `DESCRIPTION:${escapeIcs('Confirm details with the organizer: ' + event.url)}`,
      `URL:${event.url}`, 'END:VEVENT', 'END:VCALENDAR', ''
    ];
    const blob = new Blob([lines.map(foldIcs).join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber-event-${event.start}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function eventCard(event, headingLevel) {
    const card = document.createElement('article');
    card.className = 'event-card';
    const heading = document.createElement(headingLevel);
    const link = document.createElement('a');
    link.href = event.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = event.title;
    heading.appendChild(link);
    const date = document.createElement('p');
    date.textContent = dateRange(event);
    const place = document.createElement('p');
    place.textContent = event.location;
    const note = document.createElement('p');
    note.textContent = event.source === 'manual'
      ? `${event.note} Listing reviewed ${event.reviewedAt}.`
      : event.note;
    const download = document.createElement('button');
    download.type = 'button';
    download.className = 'event-download';
    download.textContent = 'Add all-day event to calendar (.ics)';
    download.addEventListener('click', () => downloadEvent(event));
    card.append(heading, date, place, note, download);
    return card;
  }

  function renderYear() {
    yearList.replaceChildren();
    if (!events.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No dated events are currently listed for 2027. Check the announcement watch list below.';
      yearList.appendChild(empty);
      return;
    }
    for (const event of events) yearList.appendChild(eventCard(event, 'h3'));
  }

  function render() {
    const label = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(Date.UTC(year, month, 1)));
    monthHeading.textContent = label;
    caption.textContent = label;
    listHeading.textContent = `Events in ${label}`;
    previous.disabled = month === 0;
    next.disabled = month === 11;
    days.replaceChildren();
    list.replaceChildren();
    const first = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const monthStart = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const monthEnd = `${year}-${String(month + 1).padStart(2, '0')}-${String(count).padStart(2, '0')}`;
    const monthEvents = events.filter(event => event.start <= monthEnd && event.end >= monthStart);
    let row;
    for (let cell = 0; cell < Math.ceil((first + count) / 7) * 7; cell++) {
      if (cell % 7 === 0) { row = document.createElement('tr'); days.appendChild(row); }
      const td = document.createElement('td');
      const day = cell - first + 1;
      if (day > 0 && day <= count) {
        td.appendChild(document.createTextNode(String(day)));
        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayEvents = monthEvents.filter(event => event.start <= date && event.end >= date);
        if (dayEvents.length) {
          td.className = 'has-events';
          const a = document.createElement('a');
          a.href = '#event-list-heading';
          a.textContent = `${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'}`;
          a.setAttribute('aria-label', `${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'} on ${readable(date)}; view the event list`);
          td.appendChild(a);
        }
      }
      row.appendChild(td);
    }
    if (!monthEvents.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No dated events are currently listed for this month. Check the announcement watch list below.';
      list.appendChild(empty);
      return;
    }
    for (const event of monthEvents) list.appendChild(eventCard(event, 'h4'));
  }

  previous.addEventListener('click', () => { if (month > 0) { month--; render(); } });
  next.addEventListener('click', () => { if (month < 11) { month++; render(); } });
  render();
  fetch('cyber-events.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data.events) || !Array.isArray(data.sources) || !validDate(data.manualReviewedAt)) {
        throw new Error('Invalid event data');
      }
      events = data.events.filter(event => event && typeof event.id === 'string' &&
        typeof event.title === 'string' && typeof event.location === 'string' &&
        typeof event.note === 'string' && validDate(event.start) && validDate(event.end) &&
        event.start.startsWith(`${year}-`) && event.end >= event.start && safeUrl(event.url))
        .map(event => ({ ...event, reviewedAt: data.manualReviewedAt }))
        .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
      const failed = data.sources.some(source => source.error || !source.lastSuccess ||
        !Number.isFinite(Date.parse(source.lastSuccess)) || Date.now() - Date.parse(source.lastSuccess) > 48 * 60 * 60 * 1000);
      const successes = data.sources.map(source => source.lastSuccess).filter(Boolean).sort();
      const last = successes.length ? new Date(successes[0]).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET' : 'unavailable';
      status.textContent = failed
        ? `Some automatic sources are unavailable or more than 48 hours old. Oldest successful feed update: ${last}. Verify details with organizers.`
        : `Automatic sources last refreshed: ${last}. Separately reviewed entries last checked: ${data.manualReviewedAt}.`;
      status.classList.toggle('events-warning', failed);
      renderYear();
      render();
    })
    .catch(error => {
      status.classList.add('events-warning');
      status.textContent = `The event calendar could not load (${error.message}). Visit the sources below for current listings.`;
      yearList.textContent = 'The 2027 event listing is unavailable. Visit the sources below for current listings.';
    });
})();

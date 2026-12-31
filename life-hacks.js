(() => {
  const units = [...document.querySelectorAll('.hack-unit')];
  const clearPrint = () => {
    document.body.classList.remove('prep-print-selected');
    units.forEach(unit => unit.classList.remove('prep-print-active', 'hack-break'));
  };
  const printUnits = selected => {
    clearPrint();
    selected.forEach((unit, index) => {
      unit.classList.add('prep-print-active');
      if (index) unit.classList.add('hack-break');
    });
    document.body.classList.add('prep-print-selected');
    window.print();
  };
  const find = document.getElementById('hack-search');
  const status = document.getElementById('hack-status');
  const filter = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    units.forEach(unit => {
      const items = [...unit.querySelectorAll('.prep-checklist > li')];
      const title = unit.querySelector('h3').textContent.toLowerCase();
      let hits = 0;
      items.forEach(item => {
        const text = `${title} ${item.textContent.toLowerCase()}`;
        item.hidden = !words.every(word => text.includes(word));
        if (!item.hidden) hits++;
      });
      unit.hidden = words.length > 0 && !hits;
      shown += hits;
    });
    document.querySelectorAll('.hack-group').forEach(group => {
      group.hidden = [...group.querySelectorAll('.hack-unit')].every(unit => unit.hidden);
    });
    status.textContent = !words.length ? '' : shown ? `${shown} ${shown === 1 ? 'hack' : 'hacks'} found.` : 'No matches. Try a shorter word.';
  };
  find.addEventListener('input', filter);
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    if (!find.value) return;
    find.value = '';
    filter();
  }));

  // Checks are kept in this browser only. Each key is the list id plus the tip's bold title, so reordering tips is safe.
  const storeKey = 'life-hacks-checked';
  const boxes = [...document.querySelectorAll('.hack-unit .prep-checklist input[type="checkbox"]')];
  const keyFor = box => `${box.closest('.hack-unit').id}|${box.closest('label').querySelector('strong').textContent.trim()}`;
  const saved = document.getElementById('hack-saved');
  const clear = document.getElementById('hack-clear');
  const showCount = () => {
    const count = boxes.filter(box => box.checked).length;
    saved.textContent = count ? `${count} of ${boxes.length} checked.` : '';
    clear.hidden = !count;
  };
  const saveChecks = () => {
    try { localStorage.setItem(storeKey, JSON.stringify(boxes.filter(box => box.checked).map(keyFor))); } catch (error) { /* Storage is off; checks last until the page closes. */ }
    showCount();
  };
  try {
    const stored = JSON.parse(localStorage.getItem(storeKey) || '[]');
    if (Array.isArray(stored)) boxes.forEach(box => { box.checked = stored.includes(keyFor(box)); });
  } catch (error) { /* Start with nothing checked. */ }
  boxes.forEach(box => box.addEventListener('change', saveChecks));
  clear.addEventListener('click', () => {
    if (!confirm('Clear all of your checks on this page?')) return;
    boxes.forEach(box => { box.checked = false; });
    saveChecks();
  });
  showCount();

  document.querySelectorAll('.hack-unit .prep-print').forEach(button => button.addEventListener('click', () => printUnits([button.closest('.hack-unit')])));
  document.querySelectorAll('[data-print-group]').forEach(button => button.addEventListener('click', () =>
    printUnits([...document.getElementById(button.dataset.printGroup).querySelectorAll('.hack-unit')])));
  document.getElementById('hack-print-all').addEventListener('click', () => printUnits(units));
  window.addEventListener('afterprint', clearPrint);
})();

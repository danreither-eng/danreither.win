(() => {
  const clear = () => {
    document.body.classList.remove('print-drip', 'print-drip-one');
    document.querySelectorAll('.drip-active').forEach(el => el.classList.remove('drip-active'));
  };
  document.querySelectorAll('.drip-list .prep-print').forEach(button => button.addEventListener('click', () => {
    clear();
    button.closest('.drip-list').classList.add('drip-active');
    document.body.classList.add('print-drip', 'print-drip-one');
    window.print();
  }));
  document.getElementById('drip-print-all').addEventListener('click', () => {
    clear();
    document.body.classList.add('print-drip');
    window.print();
  });
  window.addEventListener('afterprint', clear);

  const form = document.getElementById('dripCalc');
  const result = document.getElementById('dripResult');
  const update = () => {
    const v = name => Number(form.elements[name].value);
    if (['len', 'wid', 'lines', 'space', 'gph', 'inch', 'days'].some(name => !(v(name) > 0))) {
      result.textContent = 'Enter a number above zero in every box.';
      return;
    }
    const emitters = Math.max(1, Math.floor(v('len') * 12 / v('space'))) * Math.round(v('lines'));
    const flow = emitters * v('gph');
    const gallons = v('len') * v('wid') * v('inch') * 0.623;
    const minutes = Math.max(1, Math.round(gallons / flow * 60 / v('days')));
    const tubing = v('len') * Math.round(v('lines'));
    result.textContent = `${emitters} emitters on ${+tubing.toFixed(1)} ft of dripline, using ${+flow.toFixed(1)} gph. ` +
      `The bed needs about ${Math.round(gallons)} gallons a week. Run ${minutes} minutes, ${v('days')} ${v('days') === 1 ? 'time' : 'times'} a week.` +
      (flow > 200 ? ' That is more than one half-inch line can carry, so split the bed into zones.' : '');
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  update();
})();

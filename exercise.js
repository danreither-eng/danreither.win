// Runs the animated figures and the interval timer on exercise.html.
(() => {
  const { MOVES, geometry } = window.ExerciseMoves;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const allButton = document.getElementById('toggleAllMoves');
  const figures = [...document.querySelectorAll('svg[data-move]')].filter(svg => MOVES[svg.dataset.move]).map(svg => ({
    name: svg.dataset.move,
    parts: Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(node => [node.dataset.part, node])),
    button: svg.parentElement.querySelector('.move-toggle'),
    svg, playing: !calm, visible: false, time: 0
  }));
  let last = 0, frame = 0;

  function tick(now) {
    const elapsed = Math.min(now - last, 100);
    last = now;
    let active = false;
    for (const figure of figures) {
      if (!figure.playing || !figure.visible) continue;
      active = true;
      figure.time += elapsed;
      const shape = geometry(figure.name, figure.time);
      for (const part in shape) for (const key in shape[part]) figure.parts[part].setAttribute(key, shape[part][key]);
    }
    frame = active ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function show(figure) {
    figure.button.textContent = figure.playing ? '\u275A\u275A' : '\u25B6';
    figure.button.setAttribute('aria-label', `${figure.playing ? 'Pause' : 'Play'} ${figure.button.dataset.name} animation`);
  }
  function showAll() {
    allButton.textContent = figures.some(figure => figure.playing) ? 'Pause all animations' : 'Play all animations';
  }
  for (const figure of figures) {
    figure.button.hidden = false;
    show(figure);
    figure.button.addEventListener('click', () => { figure.playing = !figure.playing; show(figure); showAll(); wake(); });
  }
  allButton.hidden = false;
  showAll();
  allButton.addEventListener('click', () => {
    const playing = !figures.some(figure => figure.playing);
    for (const figure of figures) { figure.playing = playing; show(figure); }
    showAll();
    wake();
  });
  const bySvg = new Map(figures.map(figure => [figure.svg, figure]));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) bySvg.get(entry.target).visible = entry.isIntersecting;
    wake();
  });
  for (const figure of figures) observer.observe(figure.svg);

  const nudge = document.getElementById('nudgeText');
  const nudges = [...nudge.parentElement.querySelectorAll('li')].map(item => item.textContent);
  const nextNudge = document.getElementById('nextNudge');
  let nudgeIndex = 0;
  nudge.setAttribute('aria-live', 'polite');
  nextNudge.hidden = false;
  nextNudge.addEventListener('click', () => { nudge.textContent = nudges[++nudgeIndex % nudges.length]; });

  // Interval timer. Uses clock time, so a throttled tab stays accurate.
  const box = document.getElementById('intervalTimer');
  const get = id => document.getElementById(id);
  const presets = [...box.querySelectorAll('[data-work]')];
  let plan, elapsed = 0, startedAt = 0, ticker = 0, phaseKey = '', audio;
  box.hidden = false;

  const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const total = () => plan.rounds * plan.work + (plan.rounds - 1) * plan.rest;
  function beep(pitch) {
    if (!get('timerSound').checked || !audio) return;
    const tone = audio.createOscillator(), volume = audio.createGain();
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.15, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.3);
    tone.connect(volume).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + 0.3);
  }
  function paint() {
    const now = elapsed + (ticker ? (Date.now() - startedAt) / 1000 : 0);
    get('timerProgress').value = Math.min(1, now / total());
    if (now >= total()) {
      stop();
      elapsed = total();
      box.classList.remove('is-work', 'is-rest');
      get('timerPhase').textContent = get('timerStatus').textContent = 'Done. Nice work.';
      get('timerClock').textContent = '0:00';
      get('timerStart').textContent = 'Start again';
      beep(880);
      return;
    }
    const cycle = plan.work + plan.rest;
    const round = Math.floor(now / cycle) + 1;
    const inRound = now % cycle;
    const working = inRound < plan.work;
    get('timerClock').textContent = clock(Math.ceil(working ? plan.work - inRound : cycle - inRound));
    get('timerRound').textContent = ticker || now ? `Round ${round} of ${plan.rounds}` : `${plan.rounds} rounds, ${clock(total())} in all`;
    if (ticker || now) {
      get('timerPhase').textContent = working ? 'Work' : 'Rest';
      box.classList.toggle('is-work', working);
      box.classList.toggle('is-rest', !working);
      const key = `${round}${working}`;
      if (key !== phaseKey) {
        phaseKey = key;
        get('timerStatus').textContent = working ? `Work, round ${round}` : 'Rest';
        beep(working ? 660 : 440);
      }
    }
  }
  function stop() {
    if (ticker) { clearInterval(ticker); elapsed += (Date.now() - startedAt) / 1000; }
    ticker = 0;
  }
  function reset() {
    stop();
    elapsed = 0;
    phaseKey = '';
    box.classList.remove('is-work', 'is-rest');
    get('timerPhase').textContent = 'Ready';
    get('timerStatus').textContent = '';
    get('timerStart').textContent = 'Start';
    paint();
  }
  function choose(button) {
    for (const preset of presets) preset.setAttribute('aria-pressed', String(preset === button));
    plan = { work: +button.dataset.work, rest: +button.dataset.rest, rounds: +button.dataset.rounds };
    reset();
  }
  for (const preset of presets) preset.addEventListener('click', () => choose(preset));
  get('timerReset').addEventListener('click', reset);
  get('timerStart').addEventListener('click', () => {
    if (ticker) { stop(); get('timerStart').textContent = 'Resume'; return; }
    if (elapsed >= total()) reset();
    if (!audio && window.AudioContext) audio = new AudioContext();
    startedAt = Date.now();
    ticker = setInterval(paint, 200);
    get('timerStart').textContent = 'Pause';
    paint();
  });
  choose(presets.find(preset => preset.getAttribute('aria-pressed') === 'true'));
})();

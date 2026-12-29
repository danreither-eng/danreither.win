// Poses for the animated figures on exercise.html. Each move is a loop of keyframes; limbs are
// solved with two-bone IK so arms and legs keep a constant length. Works in the browser and in Node.
(function (root) {
  const LEN = { torso: 42, arm: [20, 19], leg: [26, 26] };
  const stand = { h: [100, 87], t: 0, a: [103, 83], b: [106, 82], f: [98, 138], g: [104, 138] };
  const quad = { h: [78, 110], t: 76, a: [119, 137], b: [124, 137], f: [52, 136], g: [55, 136] };
  const plank = { h: [87, 113], t: 68, a: [127, 136], b: [131, 136], f: [39, 133], g: [42, 134] };
  const back = { h: [100, 132], t: -90, a: [58, 94], b: [62, 95], f: [126, 106], g: [128, 108] };
  const curl = { h: [100, 133], t: -72, hd: 18, a: [96, 118], b: [97, 119], f: [146, 109], g: [147, 111] };
  const seat = { h: [78, 104], t: 4, a: [98, 92], b: [102, 92], f: [106, 138], g: [109, 138] };
  const mk = (base, ...changes) => changes.map(change => Object.assign({}, base, change));
  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => {
    const angle = Math.PI / 2 - i * 2 * Math.PI / n;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  });

  const MOVES = {
    // Stretching
    fold: { ms: 2600, frames: mk(stand, {}, { h: [94, 88], t: 132, hd: 12, a: [120, 136], b: [124, 136] }) },
    hipflexor: { ms: 2200, frames: mk({ h: [90, 109], t: 2, a: [112, 102], b: [114, 103], f: [60, 136], g: [122, 138] }, {}, { h: [99, 112], t: -8, a: [96, 34] }) },
    calf: { ms: 2200, props: [['wall', 152]], frames: mk({ h: [106, 91], t: 16, a: [150, 62], b: [150, 67], f: [82, 138], g: [118, 138] }, {}, { h: [113, 95], t: 18 }) },
    // Strength
    goblet: { ms: 1700, props: [['bell', 'a']], frames: mk(stand, { a: [113, 58], b: [113, 58] }, { h: [84, 114], t: 32, hd: -14, a: [119, 91], b: [119, 91] }) },
    hinge: { ms: 1800, props: [['barbell']], frames: mk(stand, { a: [106, 84], b: [106, 84] }, { h: [82, 96], t: 68, hd: -12, a: [114, 118], b: [114, 118] }) },
    press: { ms: 1500, props: [['dumbbells']], frames: mk(stand, { a: [110, 42], b: [114, 43] }, { a: [101, 9], b: [106, 10] }) },
    // Bodyweight
    pushup: { ms: 1500, frames: mk(plank, {}, { h: [90, 126.5], t: 82 }) },
    lunge: { ms: 1000, frames: mk({ h: [104, 87], t: 2, a: [104, 82], b: [110, 82], f: [104, 138], g: [108, 138] }, {}, { h: [94, 96], f: [76, 128] }, { h: [84, 110], f: [50, 134], a: [98, 92], b: [102, 92] }, { h: [94, 96], f: [76, 128] }) },
    bridge: { ms: 1600, frames: mk({ h: [100, 133], t: -90, a: [99, 136], b: [101, 136], f: [134, 138], g: [137, 138] }, {}, { h: [97, 112], t: -118, hd: 28 }) },
    // Mobility
    catcow: { ms: 2200, frames: mk(quad, { c: -9, hd: -42 }, { c: 15, hd: 48 }) },
    worldgreatest: { ms: 2000, frames: mk({ h: [84, 112], t: 70, a: [119, 134], b: [125, 135], f: [38, 132], g: [118, 138] }, {}, { t: 66, hd: -30, a: [119, 58] }) },
    armcircle: { ms: 420, linear: true, frames: circle(100, 45, 37, 12).map(point => Object.assign({}, stand, { a: point })) },
    // Core
    plank: { ms: 1300, frames: mk({ h: [82.5, 121], t: 77, a: [138, 137], b: [142, 137], f: [32, 134], g: [34, 135] }, {}, { f: [31, 116] }, {}, { g: [31, 116] }) },
    deadbug: { ms: 1400, frames: mk(back, {}, { a: [22, 124], g: [149, 124] }, {}, { b: [22, 124], f: [149, 124] }) },
    birddog: { ms: 1400, frames: mk(quad, {}, { a: [156, 91], g: [28, 105] }, {}, { b: [156, 91], f: [28, 105] }) },
    // Cardio
    walk: { ms: 330, linear: true, frames: mk({ h: [100, 88], t: 3 }, { f: [117, 137], g: [80, 134], a: [87, 77], b: [118, 74] }, { h: [100, 87], f: [101, 138], g: [92, 127], a: [101, 83], b: [105, 82] }, { f: [80, 134], g: [117, 137], a: [118, 74], b: [87, 77] }, { h: [100, 87], f: [92, 127], g: [101, 138], a: [105, 82], b: [101, 83] }) },
    run: { ms: 190, linear: true, frames: mk({ h: [98, 84], t: 10 }, { f: [122, 126], g: [66, 114], a: [92, 68], b: [124, 52] }, { h: [98, 88], f: [99, 138], g: [80, 112], a: [106, 68], b: [114, 62] }, { f: [66, 114], g: [122, 126], a: [124, 52], b: [92, 68] }, { h: [98, 88], f: [80, 112], g: [99, 138], a: [114, 62], b: [106, 68] }) },
    stepup: { ms: 1300, props: [['box', 114, 116, 50], ['pack']], frames: mk({ h: [101, 88], t: 10, a: [112, 78], b: [114, 78], f: [92, 138], g: [130, 114] }, {}, { h: [128, 64], t: 2, a: [130, 60], b: [134, 60], f: [125, 114] }) },
    // HIIT
    climber: { ms: 330, frames: mk(plank, { f: [86, 130] }, { g: [86, 130] }) },
    jack: { ms: 480, front: true, frames: [{ h: [100, 87], t: 0, a: [84, 82], b: [116, 82], f: [94, 138], g: [106, 138] }, { h: [100, 88], t: 0, a: [76, 14], b: [124, 14], f: [72, 134], g: [128, 134] }] },
    squatjump: { ms: 620, frames: mk(stand, { h: [84, 113], t: 34, hd: -14, a: [84, 104], b: [88, 105] }, { h: [100, 72], t: 2, a: [90, 64], b: [94, 65], f: [99, 122], g: [104, 122] }) },
    // Yoga
    downdog: { ms: 2600, frames: mk({ h: [94, 92], t: 124, hd: 12, a: [158, 137], b: [161, 137], f: [70, 138], g: [73, 138] }, {}, { h: [117, 116], t: 66, hd: -4 }) },
    warrior: { ms: 2600, frames: [{ h: [97, 95], t: 0, a: [84, 86], b: [112, 86], f: [62, 138], g: [124, 138] }, { h: [101, 104], t: 0, a: [63, 62], b: [139, 62], f: [62, 138], g: [126, 138] }] },
    tree: { ms: 2600, front: true, frames: [{ h: [100, 87], t: 0, a: [84, 82], b: [116, 82], f: [96, 138], g: [106, 138] }, { h: [98, 87], t: 0, a: [97, 12], b: [101, 12], f: [96, 138], g: [100, 114] }] },
    // Pilates
    hundred: { ms: 260, frames: mk(curl, { a: [97, 112], b: [98, 113] }, { a: [97, 125], b: [98, 126] }) },
    legstretch: { ms: 900, frames: mk(curl, { f: [119, 114], g: [149, 115], a: [97, 109], b: [99, 110] }, { g: [119, 114], f: [149, 115], a: [97, 109], b: [99, 110] }) },
    swimming: { ms: 420, frames: mk({ h: [92, 131], t: 82, hd: -10 }, { a: [170, 112], b: [171, 128], f: [41, 135], g: [42, 120] }, { a: [170, 128], b: [171, 112], f: [41, 120], g: [42, 135] }) },
    // Kettlebells and bands
    swing: { ms: 900, props: [['bell', 'a']], frames: mk(stand, { h: [80, 99], t: 66, hd: -14, a: [92, 110], b: [92, 110] }, { a: [137, 51], b: [137, 51] }) },
    bandrow: { ms: 1300, props: [['anchor', 178, 62]], frames: mk(stand, { h: [94, 90], a: [131, 60], b: [132, 62] }, { h: [94, 90], a: [103, 66], b: [106, 67] }) },
    pullapart: { ms: 1500, front: true, elbows: [-1, 1], props: [['band']], frames: [{ h: [100, 87], t: 0, a: [82, 58], b: [118, 58], f: [92, 138], g: [108, 138] }, { h: [100, 87], t: 0, a: [54, 50], b: [146, 50], f: [92, 138], g: [108, 138] }] },
    // Balance
    singleleg: { ms: 2400, props: [['rail', 138, 86]], frames: mk(stand, { b: [135, 85], f: [100, 138] }, { b: [135, 85], f: [100, 138], g: [116, 110] }) },
    heeltoe: { ms: 800, linear: true, props: [['line']], frames: mk({ h: [100, 87], a: [66, 58], b: [135, 58] }, { f: [110, 138], g: [94, 138] }, { f: [101, 138], g: [106, 126] }, { f: [94, 138], g: [110, 138] }, { f: [106, 126], g: [101, 138] }) },
    taichi: { ms: 2800, frames: [{ h: [90, 97], t: 0, a: [108, 74], b: [112, 66], f: [70, 138], g: [124, 138] }, { h: [106, 98], t: 4, a: [144, 62], b: [142, 54], f: [70, 138], g: [124, 138] }] },
    // Desk breaks
    sitstand: { ms: 950, props: [['chair']], frames: mk(seat, { a: [112, 74], b: [114, 75] }, { h: [88, 98], t: 40, hd: -18, a: [138, 82], b: [140, 83] }, { h: [104, 87], t: 2, a: [140, 58], b: [142, 59] }, { h: [88, 98], t: 40, hd: -18, a: [138, 82], b: [140, 83] }) },
    thoracic: { ms: 2300, props: [['chair']], frames: mk(seat, { t: 10, a: [82, 46], b: [84, 46] }, { t: -14, hd: -16, a: [58, 48], b: [60, 48] }) },
    deskpush: { ms: 1500, props: [['desk']], frames: mk({ a: [135, 95], b: [138, 95], f: [70, 138], g: [73, 138] }, { h: [101, 94], t: 35 }, { h: [109, 104], t: 50 }) },
    // Seated and adaptive
    march: { ms: 620, props: [['chair']], frames: mk(seat, { f: [108, 116], a: [96, 88], b: [108, 66] }, { g: [110, 116], a: [108, 66], b: [96, 88] }) },
    seatpress: { ms: 1500, props: [['wheelchair'], ['dumbbells']], frames: mk(seat, { t: 0, a: [92, 58], b: [95, 59] }, { t: 0, a: [80, 26], b: [84, 26] }) },
    boxing: { ms: 330, props: [['wheelchair']], frames: mk(seat, { a: [120, 58], b: [94, 58] }, { a: [92, 58], b: [122, 58] }) }
  };

  const rad = degrees => degrees * Math.PI / 180;
  const move = (point, angle, length) => [point[0] + length * Math.sin(rad(angle)), point[1] - length * Math.cos(rad(angle))];

  // Returns [joint, end]. A positive side bends knees forward; elbows use the negative side.
  function limb(from, to, [upper, lower], side) {
    let dx = to[0] - from[0], dy = to[1] - from[1];
    const raw = Math.hypot(dx, dy) || 0.001;
    const reach = Math.max(Math.abs(upper - lower) + 0.5, Math.min(raw, upper + lower - 0.2));
    dx /= raw; dy /= raw;
    const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
    const out = Math.sqrt(Math.max(0, upper * upper - along * along)) * side;
    return [[from[0] + dx * along + dy * out, from[1] + dy * along - dx * out], [from[0] + dx * reach, from[1] + dy * reach]];
  }

  const mix = (a, b, k) => Array.isArray(a) ? a.map((value, i) => mix(value, b[i], k)) : a + (b - a) * k;
  function poseAt(spec, ms) {
    const count = spec.frames.length;
    const place = (ms / spec.ms) % count;
    const index = Math.floor(place);
    let k = place - index;
    if (!spec.linear) k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const from = spec.frames[index], to = spec.frames[(index + 1) % count];
    const pose = {};
    for (const key of ['h', 't', 'hd', 'c', 'a', 'b', 'f', 'g']) pose[key] = mix(from[key] || 0, to[key] || 0, k);
    return pose;
  }

  const n = value => Math.round(value * 10) / 10;
  const path = points => 'M' + points.map(point => `${n(point[0])} ${n(point[1])}`).join('L');

  // Every value the drawing needs for one instant, keyed by data-part.
  function geometry(name, ms) {
    const spec = MOVES[name], pose = poseAt(spec, ms), hip = pose.h;
    const shoulder = move(hip, pose.t, LEN.torso);
    const head = move(shoulder, pose.t + pose.hd, 15);
    const wide = spec.front ? [9, 5] : [0, 0];
    const at = (point, offset) => [point[0] + offset, point[1]];
    const elbowSide = spec.elbows || (spec.front ? [1, -1] : [-1, -1]);
    const kneeSide = spec.front ? [-1, 1] : [1, 1];
    const armA = limb(at(shoulder, -wide[0]), pose.a, LEN.arm, elbowSide[0]);
    const armB = limb(at(shoulder, wide[0]), pose.b, LEN.arm, elbowSide[1]);
    const legF = limb(at(hip, -wide[1]), pose.f, LEN.leg, kneeSide[0]);
    const legG = limb(at(hip, wide[1]), pose.g, LEN.leg, kneeSide[1]);
    const toe = ([knee, ankle]) => {
      const dx = (ankle[0] - knee[0]) / LEN.leg[1], dy = (ankle[1] - knee[1]) / LEN.leg[1];
      return spec.front ? ankle : [ankle[0] + dy * 7, ankle[1] - dx * 7];
    };
    const middle = [(hip[0] + shoulder[0]) / 2 + 2 * pose.c * -Math.cos(rad(pose.t)), (hip[1] + shoulder[1]) / 2 - 2 * pose.c * Math.sin(rad(pose.t))];
    const parts = {
      armB: { d: path([at(shoulder, wide[0]), ...armB]) },
      legG: { d: path([at(hip, wide[1]), ...legG, toe(legG)]) },
      spine: { d: `M${n(hip[0])} ${n(hip[1])}Q${n(middle[0])} ${n(middle[1])} ${n(shoulder[0])} ${n(shoulder[1])}` + (spec.front ? `M${n(shoulder[0] - 9)} ${n(shoulder[1])}L${n(shoulder[0] + 9)} ${n(shoulder[1])}M${n(hip[0] - 5)} ${n(hip[1])}L${n(hip[0] + 5)} ${n(hip[1])}` : '') },
      head: { cx: n(head[0]), cy: n(head[1]) },
      legF: { d: path([at(hip, -wide[1]), ...legF, toe(legF)]) },
      armA: { d: path([at(shoulder, -wide[0]), ...armA]) }
    };
    for (const [kind, ...args] of spec.props || []) {
      const [a, b] = [armA[1], armB[1]];
      if (kind === 'bell') {
        const dx = (a[0] - armA[0][0]) / LEN.arm[1], dy = (a[1] - armA[0][1]) / LEN.arm[1];
        parts.bell = name === 'goblet' ? { cx: n(a[0] + 2), cy: n(a[1] + 3) } : { cx: n(a[0] + dx * 8), cy: n(a[1] + dy * 8) };
      }
      if (kind === 'barbell') parts.plate = { cx: n(a[0]), cy: n(a[1]) };
      if (kind === 'dumbbells') { parts.dbB = { x: n(b[0] - 7), y: n(b[1] - 3) }; parts.dbA = { x: n(a[0] - 7), y: n(a[1] - 3) }; }
      if (kind === 'band') parts.band = { d: path([a, b]) };
      if (kind === 'anchor') parts.band = { d: path([a, args]) };
      if (kind === 'pack') { const p = move(move(hip, pose.t, 27), pose.t - 90, 8); parts.pack = { cx: n(p[0]), cy: n(p[1]) }; }
    }
    return parts;
  }

  const SCENE = {
    wall: x => `<path class="fig-prop" d="M${x} 12V140"/>`,
    box: (x, y, w) => `<rect class="fig-prop fig-fill" x="${x}" y="${y}" width="${w}" height="${140 - y}" rx="2"/>`,
    rail: (x, y) => `<path class="fig-prop" d="M${x} 140V${y}M${x - 4} ${y}h22v${140 - y}"/>`,
    chair: () => '<path class="fig-prop" d="M58 66V140M58 110H92V140"/>',
    desk: () => '<path class="fig-prop" d="M126 98H188M180 98V140"/>',
    wheelchair: () => '<path class="fig-prop" d="M58 74V110H96L104 132M50 74h8"/><circle class="fig-prop" cx="70" cy="119" r="21"/><circle class="fig-prop" cx="103" cy="135" r="5"/>',
    anchor: x => `<path class="fig-prop" d="M${x} 20V140"/>`,
    line: () => '<path class="fig-tape" d="M30 140H170"/>'
  };
  const attrs = values => Object.entries(values).map(([key, value]) => `${key}="${value}"`).join(' ');
  function markup(name, ms = 0) {
    const spec = MOVES[name], g = geometry(name, ms);
    const scene = (spec.props || []).map(([kind, ...args]) => SCENE[kind] ? SCENE[kind](...args) : '').join('');
    const draw = (part, tag, cls, extra = '') => g[part] ? `<${tag} data-part="${part}" class="${cls}" ${attrs(g[part])}${extra}/>` : '';
    return `<path class="fig-ground" d="M14 140.5H186"/>${scene}` +
      draw('band', 'path', 'fig-band') + draw('dbB', 'rect', 'fig-weight', ' width="14" height="6" rx="2"') +
      draw('armB', 'path', 'fig-far') + draw('legG', 'path', 'fig-far') + draw('pack', 'ellipse', 'fig-weight', ' rx="8" ry="12"') +
      draw('spine', 'path', 'fig-near') + draw('head', 'circle', 'fig-head', ' r="8"') + draw('legF', 'path', 'fig-near') +
      draw('plate', 'circle', 'fig-weight', ' r="11"') + draw('armA', 'path', 'fig-near') +
      draw('bell', 'circle', 'fig-weight', ' r="6.5"') + draw('dbA', 'rect', 'fig-weight', ' width="14" height="6" rx="2"');
  }

  const api = { MOVES, geometry, markup };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ExerciseMoves = api;
})(typeof self !== 'undefined' ? self : this);

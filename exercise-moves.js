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

  // ---- Exercise library: ten more moves per section ----
  const front = { h: [100, 87], t: 0, a: [84, 82], b: [116, 82], f: [92, 138], g: [108, 138] };
  const kneel = { h: [96, 110], t: 0, a: [100, 104], b: [103, 104], f: [70, 136], g: [73, 136] };
  const hinge = { h: [82, 96], t: 66, hd: -14, a: [119, 117], b: [122, 117], f: [98, 138], g: [103, 138] };
  const sit = { h: [74, 132], t: 0, a: [92, 122], b: [94, 123], f: [125, 136], g: [126, 137] };
  const prone = { h: [92, 132], t: 87, hd: -6, a: [130, 137], b: [133, 137], f: [41, 135], g: [42, 136] };
  const stance = { h: [98, 90], t: 4, a: [112, 50], b: [116, 50], f: [82, 138], g: [114, 138] };
  const add = (name, ms, base, frames, extra) => { MOVES[name] = Object.assign({ ms, frames: mk(base, ...frames) }, extra); };
  const props = (...list) => ({ props: list });
  const FRONT = { front: true };
  const walkSteps = MOVES.walk.frames, runSteps = MOVES.run.frames;
  const pedals = circle(100, 112, 12, 8).map((point, i, all) => ({ f: point, g: all[(i + 4) % 8] }));
  const rider = { h: [84, 78], t: 38, hd: -20, a: [127, 74], b: [130, 75] };

  // Stretching
  add('quad', 2200, stand, [{ b: [135, 85] }, { b: [135, 85], f: [84, 98], a: [84, 98] }], props(['rail', 138, 86]));
  add('figfour', 2400, back, [{ f: [120, 108], g: [128, 110], a: [92, 120], b: [94, 121] }, { f: [112, 98], g: [118, 98], a: [94, 113], b: [95, 114] }]);
  add('butterfly', 1900, { h: [100, 131], t: 0, a: [94, 126], b: [106, 126] }, [{ f: [90, 136], g: [110, 136] }, { f: [95, 137], g: [105, 137] }], FRONT);
  add('strap', 2400, back, [{ f: [142, 104], g: [151, 136], a: [90, 114], b: [91, 116] }, { f: [106, 81], g: [151, 136], a: [90, 112], b: [91, 114] }]);
  add('seatfold', 2600, sit, [{}, { t: 50, hd: 10, a: [124, 128], b: [126, 128] }]);
  add('child', 2600, quad, [{}, { h: [62, 116], t: 101, hd: 6, a: [140, 136], b: [142, 137], f: [54, 136], g: [56, 136] }]);
  add('doorway', 2300, stand, [{ h: [94, 88], a: [92, 38], b: [94, 38], f: [84, 138], g: [112, 138] }, { h: [108, 91], t: 7, a: [92, 38], b: [94, 38], f: [84, 138], g: [118, 138] }], props(['post', 92]));
  add('triceps', 2200, front, [{}, { a: [101, 38], b: [90, 22] }], FRONT);
  add('crossbody', 2200, front, [{}, { a: [124, 52], b: [106, 58] }], { front: true, elbows: [1, -1] });
  add('sidebend', 2300, front, [{}, { h: [96, 87], t: 18, a: [128, 20], b: [124, 84] }], FRONT);
  // Strength
  add('dbrow', 1400, hinge, [{ b: [106, 106] }, { a: [104, 92], b: [106, 106] }], props(['dumbbell']));
  add('bench', 1500, { h: [96, 106], t: -90, f: [124, 138], g: [127, 138] }, [{ a: [56, 68], b: [57, 68] }, { a: [60, 92], b: [61, 92] }], props(['box', 38, 112, 66], ['barbell']));
  add('splitsquat', 1500, stand, [{ h: [94, 90], t: 4, f: [52, 110], g: [112, 138], a: [97, 86], b: [101, 86] }, { h: [90, 111], t: 8, f: [52, 110], g: [112, 138], a: [96, 107], b: [100, 107] }], props(['box', 28, 114, 28], ['dumbbells']));
  add('carry', 400, {}, walkSteps.map(step => Object.assign({}, step, { a: [103, 84], b: [105, 84] })), { linear: true, props: [['dumbbells']] });
  add('latraise', 1500, front, [{}, { a: [54, 50], b: [146, 50] }], { front: true, props: [['dumbbells']] });
  add('curl', 1300, stand, [{}, { a: [112, 54], b: [115, 55] }], props(['dumbbells']));
  add('hipthrust', 1500, { f: [126, 138], g: [129, 138] }, [{ h: [92, 127], t: -64, a: [90, 119], b: [91, 119] }, { h: [99, 108], t: -88, a: [95, 101], b: [96, 101] }], props(['box', 30, 112, 32], ['barbell']));
  add('pulldown', 1500, seat, [{ t: 0, a: [90, 25], b: [93, 25] }, { t: -8, a: [86, 54], b: [89, 54] }], props(['chair'], ['cord', 92, 3]));
  add('calfraise', 1200, stand, [{ b: [135, 85] }, { h: [101, 81], b: [135, 82], f: [100, 131], g: [106, 131], q: 48 }], props(['rail', 138, 86], ['dumbbell']));
  add('suitcase', 1500, stand, [{}, { h: [84, 106], t: 48, hd: -14, a: [112, 115], b: [104, 104] }], props(['dumbbell']));
  // Bodyweight
  add('airsquat', 1400, stand, [{ a: [128, 62], b: [131, 63] }, { h: [84, 114], t: 32, hd: -14, a: [142, 82], b: [144, 83] }]);
  add('pullup', 1500, { t: 0, a: [100, 13], b: [104, 13] }, [{ h: [98, 93], f: [84, 134], g: [88, 135] }, { h: [96, 68], t: -4, f: [82, 108], g: [86, 109] }], props(['beam', 66, 138, 11]));
  add('dip', 1400, stand, [{ h: [84, 99], t: -8, a: [72, 97], b: [74, 97], f: [128, 138], g: [131, 138] }, { h: [86, 118], t: -2, a: [72, 97], b: [74, 97], f: [128, 138], g: [131, 138] }], props(['box', 38, 100, 36]));
  add('wallsit', 2300, stand, [{ h: [77, 96], t: 0, a: [92, 90], b: [94, 91], f: [102, 138], g: [105, 138] }, { h: [77, 112], t: 0, a: [100, 100], b: [102, 101], f: [102, 138], g: [105, 138] }], props(['wall', 68]));
  add('pike', 1500, { a: [150, 137], b: [153, 137], f: [74, 138], g: [77, 138] }, [{ h: [98, 92], t: 122, hd: 14 }, { h: [98, 93], t: 137, hd: -8 }]);
  add('tablerow', 1500, { a: [80, 80], b: [83, 80], f: [170, 134], g: [172, 135] }, [{ h: [121, 125], t: -80 }, { h: [121, 115], t: -69 }], props(['beam', 58, 112, 77]));
  add('superman', 1600, prone, [{ a: [170, 134], b: [171, 135] }, { t: 77, hd: -8, a: [169, 112], b: [170, 114], f: [43, 119], g: [44, 121] }]);
  add('bearcrawl', 520, { h: [82, 104], t: 82 }, [{ a: [134, 136], b: [118, 137], f: [52, 134], g: [66, 134] }, { a: [118, 137], b: [134, 136], f: [66, 134], g: [52, 134] }]);
  add('sideplank', 1700, { b: [134, 137], f: [36, 134], g: [38, 135] }, [{ h: [86, 129], t: 67, a: [96, 118] }, { h: [86, 118], t: 75, a: [128, 70] }]);
  add('inchworm', 1700, { f: [70, 138], g: [73, 138] }, [{ h: [70, 88], t: 128, hd: 10, a: [108, 136], b: [111, 136] }, { h: [118, 116], t: 66, a: [158, 137], b: [161, 137] }]);
  // Mobility
  MOVES.hipcircle = { ms: 330, linear: true, props: [['rail', 138, 86]], frames: circle(110, 114, 11, 10).map(point => Object.assign({}, stand, { b: [135, 85], g: point, f: [100, 138] })) };
  add('anklerock', 1300, { t: 4, f: [60, 136], g: [116, 138] }, [{ h: [88, 109], a: [108, 104], b: [110, 104] }, { h: [97, 111], t: 10, a: [118, 106], b: [120, 106] }]);
  add('ninety', 1600, { h: [100, 130], t: 0, a: [80, 120], b: [120, 120] }, [{ f: [84, 137], g: [134, 131] }, { f: [66, 131], g: [116, 137] }], FRONT);
  add('thread', 1900, quad, [{ a: [120, 62], hd: -30 }, { t: 84, a: [92, 130], hd: 12 }]);
  add('wallslide', 1700, front, [{ a: [71, 34], b: [129, 34] }, { a: [80, 9], b: [120, 9] }], FRONT);
  add('necknod', 1700, stand, [{ hd: -26 }, { hd: 40 }]);
  add('quadrock', 1600, quad, [{ h: [68, 114], t: 80 }, { h: [84, 109], t: 76 }]);
  add('deepsquat', 2300, stand, [{ a: [118, 62], b: [120, 63] }, { h: [83, 123], t: 24, hd: -12, a: [120, 104], b: [122, 105] }]);
  add('legswing', 700, stand, [{ b: [135, 85], f: [70, 128], g: [101, 138], t: 6 }, { b: [135, 85], f: [134, 124], g: [101, 138], t: -3 }], props(['rail', 138, 86]));
  add('cossack', 1700, { t: 0, f: [64, 138], g: [136, 138] }, [{ h: [82, 114], a: [84, 90], b: [102, 90] }, { h: [100, 102], a: [92, 76], b: [108, 76] }, { h: [118, 114], a: [98, 90], b: [116, 90] }, { h: [100, 102], a: [92, 76], b: [108, 76] }], FRONT);
  // Core
  add('hollow', 1700, curl, [{ f: [122, 112], g: [124, 113], a: [92, 112], b: [94, 113] }, { a: [24, 106], b: [25, 108], f: [149, 116], g: [150, 118] }]);
  add('chop', 1300, stand, [{ a: [127, 21], b: [129, 23] }, { t: 8, a: [116, 80], b: [118, 81] }], props(['anchor', 178, 14]));
  add('heeltap', 1100, back, [{ f: [126, 137] }, {}, { g: [128, 137] }, {}]);
  add('shouldertap', 800, plank, [{}, { a: [128, 106] }, {}, { b: [122, 106] }]);
  add('suitmarch', 800, stand, [{ g: [114, 112] }, {}, { f: [110, 112] }, {}], props(['dumbbell']));
  add('revcrunch', 1300, back, [{ a: [96, 137], b: [97, 137] }, { h: [97, 126], t: -98, hd: 8, f: [92, 88], g: [94, 90], a: [96, 137], b: [97, 137] }]);
  add('bearhold', 1700, quad, [{}, { h: [80, 103], t: 82, f: [54, 134], g: [57, 134] }]);
  add('kneetuck', 1200, { h: [86, 132], t: -30, a: [60, 133], b: [62, 134] }, [{ f: [136, 122], g: [137, 124] }, { t: -16, f: [112, 118], g: [114, 119] }]);
  add('seattwist', 900, { h: [100, 128], t: 0, f: [86, 137], g: [114, 137] }, [{ a: [68, 108], b: [76, 110] }, { a: [124, 110], b: [132, 108] }], FRONT);
  add('sidethread', 1500, { h: [86, 118], t: 75, b: [134, 137], f: [36, 134], g: [38, 135] }, [{ a: [128, 70] }, { t: 80, a: [104, 134] }]);
  // Cardio
  add('cycle', 110, rider, pedals, { linear: true, props: [['bike']] });
  add('row', 1100, { f: [130, 120], g: [132, 121] }, [{ h: [102, 116], t: 24, a: [152, 98], b: [153, 99] }, { h: [80, 116], t: -16, a: [84, 94], b: [86, 95] }], props(['box', 50, 124, 108], ['cord', 178, 104]));
  MOVES.swimlap = { ms: 150, linear: true, props: [['water', 96]], frames: circle(134, 88, 36, 10).map((point, i, all) => ({ h: [92, 91], t: 87, hd: -4, a: point, b: all[(i + 5) % 10], f: [42, i % 4 < 2 ? 84 : 98], g: [42, i % 4 < 2 ? 98 : 84] })) };
  add('jumprope', 260, front, [{ a: [74, 76], b: [126, 76], f: [96, 138], g: [104, 138] }, { h: [100, 80], a: [74, 70], b: [126, 70], f: [96, 130], g: [104, 130] }], { front: true, props: [['rope']] });
  add('stairs', 900, { t: 10 }, [{ h: [94, 86], f: [84, 138], g: [112, 122], a: [84, 78], b: [116, 70] }, { h: [122, 68], f: [138, 104], g: [112, 122], a: [140, 54], b: [106, 60] }], props(['box', 98, 124, 28], ['box', 126, 106, 46]));
  add('dance', 420, front, [{ h: [92, 88], a: [66, 40], b: [118, 70], f: [88, 138], g: [112, 134] }, { h: [100, 91], a: [72, 60], b: [128, 60] }, { h: [108, 88], a: [82, 70], b: [134, 40], f: [88, 134], g: [112, 138] }, { h: [100, 91], a: [72, 60], b: [128, 60] }], FRONT);
  add('hike', 420, {}, walkSteps.map((step, i) => Object.assign({}, step, { t: 11, a: [[104, 72], [118, 70], [128, 66], [116, 70]][i], b: [[130, 66], [118, 70], [106, 72], [118, 70]][i] })), { linear: true, props: [['pack'], ['poles']] });
  add('shadowbox', 340, stance, [{ a: [138, 46], b: [116, 44] }, {}, { b: [140, 46], a: [112, 46], t: 10 }, {}]);
  add('marchplace', 520, stand, [{ g: [116, 108], a: [118, 60], b: [92, 78] }, { f: [112, 108], a: [90, 78], b: [120, 60] }]);
  add('waterwalk', 620, {}, walkSteps, { linear: true, props: [['water', 66]] });
  // Intervals
  add('burpee', 620, stand, [{}, { h: [84, 116], t: 60, a: [124, 134], b: [126, 135], f: [98, 138], g: [101, 138] }, { a: [127, 136], b: [131, 136], h: plank.h, t: plank.t, f: plank.f, g: plank.g }, { h: [84, 116], t: 60, a: [124, 134], b: [126, 135], f: [98, 138], g: [101, 138] }]);
  add('highknee', 210, stand, [{ h: [100, 84], g: [118, 100], f: [100, 135], a: [120, 54], b: [90, 74] }, { h: [100, 84], f: [116, 100], g: [102, 135], a: [88, 74], b: [120, 54] }]);
  add('skater', 720, {}, [{ h: [80, 94], t: 6, a: [92, 74], b: [58, 60], f: [74, 138], g: [104, 130] }, { h: [120, 94], t: -6, a: [142, 60], b: [108, 74], f: [96, 130], g: [126, 138] }], FRONT);
  add('jumplunge', 380, { t: 4 }, [{ h: [92, 106], f: [60, 134], g: [118, 138], a: [116, 88], b: [80, 98] }, { h: [92, 78], f: [84, 120], g: [102, 120], a: [98, 72], b: [98, 72] }, { h: [92, 106], g: [60, 134], f: [118, 138], b: [116, 88], a: [80, 98] }, { h: [92, 78], f: [102, 120], g: [84, 120], a: [98, 72], b: [98, 72] }]);
  add('thruster', 900, stand, [{ h: [84, 114], t: 32, hd: -14, a: [116, 74], b: [119, 75] }, { a: [102, 9], b: [106, 10] }], props(['dumbbells']));
  add('fastfeet', 120, front, [{ h: [100, 95], a: [82, 74], b: [118, 74], f: [86, 130], g: [114, 138] }, { h: [100, 95], a: [82, 74], b: [118, 74], f: [86, 138], g: [114, 130] }], FRONT);
  add('boxjump', 620, {}, [{ h: [74, 112], t: 36, hd: -14, a: [72, 98], b: [75, 99], f: [90, 138], g: [94, 138] }, { h: [108, 66], t: 10, a: [140, 34], b: [142, 36], f: [114, 98], g: [118, 98] }, { h: [136, 68], t: 16, a: [166, 50], b: [168, 51], f: [140, 110], g: [144, 110] }, { h: [136, 60], t: 2, a: [140, 56], b: [142, 56], f: [138, 110], g: [142, 110] }], props(['box', 118, 113, 48]));
  add('slam', 700, stand, [{ a: [108, 17], b: [110, 18] }, { h: [84, 104], t: 56, a: [124, 116], b: [126, 116] }], props(['bell', 'a']));
  add('battlerope', 240, { h: [92, 98], t: 18, f: [92, 138], g: [104, 138] }, [{ a: [132, 48], b: [134, 82] }, { a: [132, 82], b: [134, 48] }], props(['ropes', 188, 136]));
  add('bikesprint', 55, Object.assign({}, rider, { h: [86, 72], t: 48 }), pedals, { linear: true, props: [['bike']] });
  // Yoga
  add('mountain', 2600, stand, [{}, { a: [101, 7], b: [105, 7], hd: -8 }]);
  add('chairpose', 2600, stand, [{}, { h: [84, 107], t: 24, hd: -10, a: [122, 38], b: [125, 39] }]);
  add('cobra', 2500, prone, [{}, { t: 52, hd: -28, a: [130, 137], b: [133, 137] }]);
  add('triangle', 2600, { f: [70, 138], g: [130, 138] }, [{ h: [100, 98], t: 0, a: [62, 56], b: [138, 56] }, { h: [98, 98], t: 70, hd: -10, a: [138, 46], b: [138, 121] }]);
  add('warriorone', 2600, { f: [62, 138], g: [126, 138] }, [{ h: [97, 95], t: 0, a: [102, 90], b: [104, 90] }, { h: [101, 105], t: -4, a: [100, 25], b: [103, 25] }]);
  add('warriorthree', 2500, stand, [{ a: [104, 12], b: [106, 12] }, { h: [100, 88], t: 84, hd: -8, f: [49, 86], g: [103, 138], a: [180, 82], b: [181, 84] }]);
  add('pigeon', 2600, { h: [92, 124], f: [42, 136], g: [112, 136] }, [{ t: 6, a: [112, 112], b: [114, 113] }, { t: 74, hd: 14, a: [168, 136], b: [169, 136] }]);
  add('camel', 2500, kneel, [{}, { h: [100, 111], t: -32, hd: -22, a: [72, 112], b: [75, 113] }]);
  add('boat', 2300, { h: [92, 131], t: -28 }, [{ f: [118, 134], g: [120, 135], a: [106, 112], b: [108, 113] }, { t: -32, f: [135, 102], g: [136, 104], a: [106, 106], b: [108, 107] }]);
  add('savasana', 3200, { h: [100, 133], t: -90, a: [94, 137], b: [96, 137], f: [151, 136], g: [152, 137] }, [{ c: 0 }, { c: 3 }]);
  // Pilates
  add('rollup', 1700, { h: [84, 132], f: [135, 136], g: [136, 137] }, [{ t: -90, a: [44, 94], b: [46, 94] }, { t: -28, c: 5, hd: 24, a: [102, 90], b: [104, 91] }, { t: 44, c: 6, hd: 20, a: [138, 126], b: [140, 126] }, { t: -28, c: 5, hd: 24, a: [102, 90], b: [104, 91] }]);
  add('spinestretch', 2200, sit, [{ a: [108, 104], b: [110, 105] }, { t: 36, c: 10, hd: 40, a: [132, 114], b: [134, 115] }]);
  add('sidelift', 1500, { h: [96, 130], t: 78, a: [116, 137], b: [150, 137], g: [45, 135] }, [{ f: [45, 132] }, { f: [54, 100] }]);
  add('clam', 1300, { h: [98, 130], t: 80, a: [118, 137], b: [150, 137], g: [54, 136] }, [{ f: [53, 134] }, { f: [66, 134] }], { knees: [-1, -1] });
  add('doubleleg', 1700, curl, [{ f: [119, 114], g: [121, 115], a: [98, 112], b: [99, 113] }, { f: [149, 115], g: [150, 116], a: [25, 105], b: [26, 107] }]);
  add('crisscross', 850, curl, [{ f: [117, 114], g: [150, 118], a: [52, 108], b: [54, 108] }, { g: [117, 114], f: [150, 118], a: [52, 108], b: [54, 108], t: -68 }]);
  add('bridgemarch', 1000, { h: [97, 112], t: -118, hd: 28, a: [99, 136], b: [101, 136], f: [134, 138], g: [137, 138] }, [{}, { f: [116, 90] }, {}, { g: [118, 90] }]);
  MOVES.legcircle = { ms: 330, linear: true, frames: circle(110, 92, 9, 10).map(point => Object.assign({}, back, { a: [94, 137], b: [96, 137], f: point, g: [151, 136] })) };
  add('legpull', 1100, plank, [{}, { f: [38, 110] }, {}, { g: [38, 110] }]);
  add('mermaid', 2300, { h: [100, 129], f: [80, 137], g: [120, 137] }, [{ t: 0, a: [70, 112], b: [130, 112] }, { t: 20, a: [128, 60], b: [134, 122] }], FRONT);
  // Kettlebells and bands
  add('clean', 1000, stand, [{ h: [84, 98], t: 58, hd: -14, a: [100, 112], b: [90, 84] }, { a: [112, 52], b: [90, 78] }], props(['bell', 'a']));
  add('kbpress', 1400, stand, [{ a: [112, 48], b: [90, 78] }, { a: [101, 14], b: [90, 78] }], props(['bell', 'a']));
  add('getup', 1500, {}, [{ h: [100, 133], t: -90, a: [58, 95], b: [88, 137], f: [134, 138], g: [151, 136] }, { h: [92, 110], t: 0, a: [92, 32], b: [80, 100], f: [118, 138], g: [62, 136] }, { h: [100, 88], t: 0, a: [100, 14], b: [88, 82], f: [98, 138], g: [104, 138] }, { h: [92, 110], t: 0, a: [92, 32], b: [80, 100], f: [118, 138], g: [62, 136] }], props(['bell', 'a']));
  add('kbdeadlift', 1400, stand, [{ a: [106, 82], b: [106, 82] }, { h: [80, 102], t: 54, hd: -14, a: [112, 115], b: [112, 115] }], props(['bell', 'a']));
  MOVES.halo = { ms: 260, linear: true, props: [['bell', 'a']], frames: circle(101, 32, 15, 8).map(point => Object.assign({}, stand, { a: point, b: point })) };
  add('windmill', 2200, { f: [80, 138], g: [118, 138] }, [{ h: [100, 90], t: 0, a: [100, 14], b: [108, 86] }, { h: [94, 91], t: 68, hd: -16, a: [133, 38], b: [128, 113] }], props(['bell', 'a']));
  add('bandwalk', 800, front, [{ h: [94, 95], a: [84, 74], b: [104, 74], f: [84, 138], g: [102, 138] }, { h: [106, 95], a: [96, 74], b: [116, 74], f: [86, 138], g: [126, 138] }], { front: true, props: [['footband']] });
  add('bandpress', 1300, stance, [{ a: [112, 58], b: [114, 60] }, { a: [139, 54], b: [140, 56] }], props(['anchor', 24, 62]));
  add('bandsquat', 1500, stand, [{ a: [111, 48], b: [113, 49] }, { h: [84, 114], t: 32, hd: -14, a: [116, 78], b: [118, 79] }], props(['footcord']));
  add('facepull', 1300, stance, [{ a: [139, 42], b: [140, 44] }, { a: [112, 34], b: [114, 35] }], { elbows: [1, 1], props: [['anchor', 178, 36]] });
  // Balance
  add('tandem', 1900, stand, [{ t: -3, b: [135, 85], f: [94, 138], g: [108, 138] }, { t: 3, b: [135, 85], f: [94, 138], g: [108, 138] }], props(['rail', 138, 86], ['line']));
  add('heelraise', 1300, stand, [{ b: [135, 85] }, { h: [101, 81], b: [135, 84], f: [100, 131], g: [106, 131], q: 48 }], props(['rail', 138, 86]));
  add('clock', 1100, stand, [{ b: [135, 85], f: [100, 138], g: [128, 134] }, { b: [135, 85], f: [100, 138], g: [104, 134] }, { b: [135, 85], f: [100, 138], g: [70, 134] }, { b: [135, 85], f: [100, 138], g: [104, 134] }], props(['rail', 138, 86]));
  add('cloudhands', 1900, front, [{ h: [88, 94], a: [58, 44], b: [82, 78], f: [76, 138], g: [124, 138] }, { h: [100, 96], a: [92, 40], b: [108, 80], f: [76, 138], g: [124, 138] }, { h: [112, 94], a: [118, 78], b: [142, 44], f: [76, 138], g: [124, 138] }, { h: [100, 96], a: [92, 80], b: [108, 40], f: [76, 138], g: [124, 138] }], FRONT);
  add('rooster', 2100, stand, [{}, { a: [116, 24], b: [110, 80], g: [116, 108] }]);
  add('backwalk', 520, {}, [...walkSteps].reverse(), { linear: true });
  add('stepover', 850, {}, [{ h: [82, 87], t: 2, f: [80, 138], g: [84, 138], a: [84, 82], b: [90, 80] }, { h: [88, 87], t: 4, f: [80, 138], g: [108, 112], a: [82, 80], b: [104, 72] }, { h: [106, 90], t: 4, f: [82, 134], g: [130, 138], a: [96, 82], b: [122, 74] }, { h: [88, 87], t: 4, f: [80, 138], g: [108, 112], a: [82, 80], b: [104, 72] }], props(['box', 100, 126, 10]));
  add('headmarch', 850, stand, [{ hd: -16, g: [115, 110], a: [114, 66], b: [94, 80] }, { hd: 0 }, { hd: 18, f: [111, 110], a: [92, 80], b: [116, 66] }, { hd: 0 }]);
  add('weightshift', 1500, front, [{ h: [86, 90], a: [58, 66], b: [118, 66], f: [80, 138], g: [120, 136] }, { h: [114, 90], a: [82, 66], b: [142, 66], f: [80, 136], g: [120, 138] }], FRONT);
  add('hingereach', 1900, stand, [{}, { h: [100, 89], t: 68, hd: -10, g: [52, 104], f: [101, 138], a: [146, 111], b: [104, 104] }]);
  // Desk breaks
  add('chintuck', 1600, seat, [{ hd: 34 }, { t: 0, hd: 0 }], props(['chair']));
  add('blades', 1400, seat, [{ a: [114, 74], b: [116, 75] }, { t: 0, hd: -4, a: [84, 78], b: [86, 79] }], props(['chair']));
  add('wrists', 1700, seat, [{ a: [102, 88], b: [104, 89] }, { a: [120, 66], b: [114, 72] }], props(['chair']));
  add('chairtwist', 2000, seat, [{}, { t: 0, hd: -6, a: [56, 88], b: [100, 96] }], props(['chair']));
  add('chairfour', 2200, seat, [{ f: [104, 108], a: [100, 100], b: [102, 101] }, { t: 32, hd: 8, f: [104, 108], a: [116, 100], b: [118, 101] }], props(['chair']));
  add('splitflexor', 2100, { t: 0, f: [72, 138], g: [118, 138] }, [{ h: [94, 91], a: [98, 86], b: [100, 86] }, { h: [100, 96], t: -8, a: [96, 16], b: [104, 92] }]);
  add('deskcalf', 1200, stand, [{ a: [130, 95], b: [133, 95] }, { h: [101, 81], a: [130, 95], b: [133, 95], f: [100, 131], g: [106, 131], q: 48 }], props(['desk']));
  add('deskdog', 2300, stand, [{ h: [92, 88], a: [128, 72], b: [130, 73], f: [68, 138], g: [71, 138] }, { h: [60, 91], t: 84, hd: 4, a: [134, 95], b: [137, 95], f: [68, 138], g: [71, 138] }], props(['desk']));
  add('overhead', 1900, seat, [{}, { t: -3, hd: -10, a: [78, 24], b: [81, 24] }], props(['chair']));
  add('walkcall', 400, {}, walkSteps.map(step => Object.assign({}, step, { a: [112, 34] })), { linear: true });
  // Seated and adaptive
  add('legext', 1200, seat, [{ f: [128, 112] }, {}, { g: [129, 112] }, {}], props(['chair']));
  add('heeltoes', 900, seat, [{ q: 40, f: [106, 133], g: [109, 133] }, { q: -28 }], props(['chair']));
  add('wheelcurl', 1300, seat, [{ a: [100, 88], b: [103, 89] }, { a: [92, 58], b: [95, 59] }], props(['wheelchair'], ['dumbbells']));
  add('wheelrow', 1300, seat, [{ a: [118, 70], b: [119, 72] }, { t: -2, a: [86, 78], b: [88, 79] }], props(['wheelchair'], ['anchor', 178, 70]));
  add('seatjack', 560, seat, [{ a: [84, 98], b: [88, 98], f: [98, 138], g: [101, 138] }, { a: [78, 24], b: [96, 27], f: [122, 138], g: [125, 138] }], props(['chair']));
  add('seatside', 2000, { h: [100, 104], f: [92, 138], g: [108, 138] }, [{ t: 0, a: [80, 98], b: [120, 98] }, { t: 18, a: [130, 38], b: [126, 100] }], { front: true, props: [['stool']] });
  add('wheelpush', 460, seat, [{ t: 2, a: [62, 98], b: [64, 98] }, { t: 16, a: [92, 98], b: [94, 98] }], props(['wheelchair']));
  add('seatcat', 2100, seat, [{ c: -7, hd: -34, a: [100, 94], b: [102, 94] }, { c: 11, hd: 42, a: [100, 94], b: [102, 94] }], props(['chair']));
  add('seathinge', 1900, seat, [{}, { t: 58, hd: -4, a: [120, 118], b: [122, 119] }], props(['chair']));
  add('chairlift', 1400, seat, [{ t: 0, a: [80, 91], b: [83, 91] }, { h: [78, 94], t: 0, a: [80, 91], b: [83, 91] }], props(['wheelchair']));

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
    for (const key of ['h', 't', 'hd', 'c', 'q', 'a', 'b', 'f', 'g']) pose[key] = mix(from[key] || 0, to[key] || 0, k);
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
    const kneeSide = spec.knees || (spec.front ? [-1, 1] : [1, 1]);
    const armA = limb(at(shoulder, -wide[0]), pose.a, LEN.arm, elbowSide[0]);
    const armB = limb(at(shoulder, wide[0]), pose.b, LEN.arm, elbowSide[1]);
    const legF = limb(at(hip, -wide[1]), pose.f, LEN.leg, kneeSide[0]);
    const legG = limb(at(hip, wide[1]), pose.g, LEN.leg, kneeSide[1]);
    const toe = ([knee, ankle]) => {
      const dx = (ankle[0] - knee[0]) / LEN.leg[1], dy = (ankle[1] - knee[1]) / LEN.leg[1];
      const tip = rad(pose.q);
      const sole = [dy * Math.cos(tip) + dx * Math.sin(tip), -dx * Math.cos(tip) + dy * Math.sin(tip)];
      return spec.front ? ankle : [ankle[0] + sole[0] * 7, ankle[1] + sole[1] * 7];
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
      if (kind === 'dumbbell') parts.dbA = { x: n(a[0] - 7), y: n(a[1] - 3) };
      if (kind === 'dumbbells') { parts.dbB = { x: n(b[0] - 7), y: n(b[1] - 3) }; parts.dbA = { x: n(a[0] - 7), y: n(a[1] - 3) }; }
      if (kind === 'band') parts.band = { d: path([a, b]) };
      if (kind === 'anchor' || kind === 'cord') parts.band = { d: path([a, args]) };
      if (kind === 'footband') parts.band = { d: path([[legF[1][0], legF[1][1] - 6], [legG[1][0], legG[1][1] - 6]]) };
      if (kind === 'footcord') parts.band = { d: path([a, legF[1]]) };
      if (kind === 'ropes') { const wave = 14 * Math.cos(Math.PI * ms / spec.ms); parts.band = { d: [a, b].map((hand, i) => `M${n(hand[0])} ${n(hand[1])}Q${n((hand[0] + args[0]) / 2)} ${n((hand[1] + args[1]) / 2 + (i ? wave : -wave))} ${args[0]} ${args[1]}`).join('') }; }
      if (kind === 'poles') parts.band = { d: path([a, [a[0] - 6, 139]]) + path([b, [b[0] - 6, 139]]) };
      if (kind === 'rope') parts.rope = { d: `M${n(a[0])} ${n(a[1])}Q100 ${n(75 - 148 * Math.cos(Math.PI * ms / spec.ms))} ${n(b[0])} ${n(b[1])}` };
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
    post: x => `<path class="fig-prop" d="M${x} 12V140"/>`,
    beam: (x1, x2, y) => `<path class="fig-prop" d="M${x1} ${y}H${x2}M${x1} ${y}V140M${x2} ${y}V140"/>`,
    water: y => `<path class="fig-water" d="M14 ${y}q10.75 -7 21.5 0t21.5 0t21.5 0t21.5 0t21.5 0t21.5 0t21.5 0t21.5 0V140H14Z"/>`,
    bike: () => '<circle class="fig-prop" cx="56" cy="120" r="19"/><circle class="fig-prop" cx="146" cy="120" r="19"/><path class="fig-prop" d="M56 120L82 84H126L100 112H56M82 84L100 112M124 74L146 120M76 82H90"/>',
    stool: () => '<path class="fig-prop" d="M80 110H120M84 110V140M116 110V140"/>',
    line: () => '<path class="fig-tape" d="M30 140H170"/>'
  };
  const attrs = values => Object.entries(values).map(([key, value]) => `${key}="${value}"`).join(' ');
  function markup(name, ms = 0) {
    const spec = MOVES[name], g = geometry(name, ms);
    const scene = (spec.props || []).map(([kind, ...args]) => SCENE[kind] ? SCENE[kind](...args) : '').join('');
    const draw = (part, tag, cls, extra = '') => g[part] ? `<${tag} data-part="${part}" class="${cls}" ${attrs(g[part])}${extra}/>` : '';
    return `<path class="fig-ground" d="M14 140.5H186"/>${scene}` +
      draw('band', 'path', 'fig-band') + draw('rope', 'path', 'fig-band') + draw('dbB', 'rect', 'fig-weight', ' width="14" height="6" rx="2"') +
      draw('armB', 'path', 'fig-far') + draw('legG', 'path', 'fig-far') + draw('pack', 'ellipse', 'fig-weight', ' rx="8" ry="12"') +
      draw('spine', 'path', 'fig-near') + draw('head', 'circle', 'fig-head', ' r="8"') + draw('legF', 'path', 'fig-near') +
      draw('plate', 'circle', 'fig-weight', ' r="11"') + draw('armA', 'path', 'fig-near') +
      draw('bell', 'circle', 'fig-weight', ' r="6.5"') + draw('dbA', 'rect', 'fig-weight', ' width="14" height="6" rx="2"');
  }

  const api = { MOVES, geometry, markup };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ExerciseMoves = api;
})(typeof self !== 'undefined' ? self : this);

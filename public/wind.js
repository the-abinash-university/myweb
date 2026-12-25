// The wind in the home page landscape. Seasons.astro draws the land and towers;
// this file draws what moves: the tree, the field, the wires, the animals, and the air.
// It rests when the picture is off screen, and stays still for visitors who
// ask their device for less motion.
(() => {
  const scene = document.querySelector('.scene');
  const canvas = scene?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const W = 864, H = 470; // the same canvas as Seasons.astro
  const TAU = Math.PI * 2;

  // Change these numbers to change the weather.
  // wind: steady push, gust: how much it varies, speed: how fast gusts travel,
  // field: what grows, leaves: how full the tree is, blossom: share of leaves in
  // the accent colour, air: what the wind carries, mist and birds: how many,
  // sag: how low the wires hang. Hot metal stretches, cold metal pulls tight.
  // Keep it true to nature: no birds in the monsoon sky, no bees at night.
  // The animals and where they stand are listed in Seasons.astro.
  const SEASONS = {
    vasanta: { wind: 0.25, gust: 0.25, speed: 0.9, field: 'grass', leaves: 0.8, blossom: 0.6, air: 'petal', count: 34, mist: 0, birds: 0, sag: 1.05 },
    grishma: { wind: 0.5, gust: 0.4, speed: 1.5, field: 'stubble', leaves: 0.35, blossom: 0.35, air: 'dust', count: 40, mist: 0, birds: 0, sag: 1.35 },
    varsha: { wind: 0.8, gust: 0.55, speed: 2.1, field: 'grass', leaves: 1, blossom: 0.08, air: 'rain', count: 150, mist: 2, birds: 0, sag: 1 },
    sharad: { wind: 0.3, gust: 0.3, speed: 1, field: 'kasha', leaves: 0.95, blossom: 0.04, air: 'fluff', count: 40, mist: 0, birds: 9, sag: 1 },
    hemanta: { wind: 0.2, gust: 0.2, speed: 0.8, field: 'rice', leaves: 0.65, blossom: 0.7, air: 'petal', count: 14, mist: 4, birds: 0, sag: 0.9 },
    shishira: { wind: 0.4, gust: 0.35, speed: 1.2, field: 'cane', leaves: 0.03, blossom: 1, air: 'petal', count: 8, mist: 4, birds: 3, sag: 0.8 },
  };

  // Repeatable "random" numbers, so the tree is the same tree on every visit.
  let state = 7;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  const between = (a, b) => a + random() * (b - a);
  const many = (count, make) => Array.from({ length: count }, (_, i) => make(i));

  // The tree: every branch knows its parent, so a gust bends the whole crown.
  const branches = [];
  const leaves = [];
  const grow = (parent, angle, length, width, depth) => {
    const index = branches.push({ parent, angle, length, width, depth }) - 1;
    if (depth >= 4) {
      for (let i = 0; i < 5; i++) {
        leaves.push({ branch: index, x: between(-15, 15), y: between(-13, 11), size: between(1.8, 3.9), turn: between(0, 3), rank: random(), tint: random() });
      }
    }
    if (depth === 7) return;
    const forks = depth > 0 && depth < 4 && random() < 0.35 ? 3 : 2;
    for (let i = 0; i < forks; i++) {
      const spread = (i / (forks - 1) - 0.5) * between(0.85, 1.25);
      grow(index, spread + between(-0.12, 0.12), length * between(0.7, 0.87), width * 0.68, depth + 1);
    }
  };
  grow(-1, -0.06, 56, 11, 0);

  const field = many(230, (i) => {
    const near = i / 230; // far plants first, so near ones cover them
    return { x: between(-10, W + 10), y: 418 + near * 56, size: 0.45 + near * 0.6, height: between(0.7, 1.15), lean: between(-0.12, 0.2) };
  });
  const air = many(150, () => ({ x: between(0, W), y: between(0, H), z: between(0.5, 1), phase: between(0, TAU) }));
  const mist = many(4, (i) => ({ x: between(0, W), y: 300 + i * 26, width: between(180, 300) }));
  const birds = many(9, (i) => ({ x: Math.ceil(i / 2) * -19, y: Math.ceil(i / 2) * (i % 2 ? 8 : -7), phase: between(0, TAU) }));
  const wires = [...scene.querySelectorAll('[data-wire]')].map((path) => path.dataset.wire.split(' ').map(Number));

  let present = [], shown; // the animals of the season on show
  let season, green, ochre, white, steel, night;
  let time = 20;
  const gust = (x) =>
    season.wind + season.gust * (0.65 * Math.sin(x * 0.007 - time * season.speed) + 0.35 * Math.sin(x * 0.019 - time * season.speed * 1.9));

  const stroke = (color, width, alpha) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
  };

  const drawWires = () => {
    for (const [x1, y1, x2, y2, mildSag] of wires) {
      const sag = mildSag * season.sag;
      const middle = (x1 + x2) / 2;
      const swing = gust(middle) * sag * 0.16 + Math.sin(time * 1.3 + middle) * sag * 0.02;
      stroke(steel, x2 < 560 ? 1.1 : 0.7, 0.75);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(middle + swing, (y1 + y2) / 2 + sag - swing * 0.5, x2, y2);
      ctx.stroke();
    }
  };

  const ROOST = 1; // the branch a peafowl sleeps on
  const drawTree = () => {
    const push = gust(200);
    stroke(green, 1, 0.95);
    for (const branch of branches) {
      const from = branches[branch.parent] ?? { endX: 205, endY: 436, turn: 0 };
      const flutter = Math.sin(time * (1.4 + branch.depth * 0.25) + branch.angle * 9) * 0.012 * branch.depth;
      branch.turn = from.turn + branch.angle + (push * 0.016 + flutter * (0.4 + season.wind)) * Math.min(branch.depth, 5);
      branch.endX = from.endX + Math.sin(branch.turn) * branch.length;
      branch.endY = from.endY - Math.cos(branch.turn) * branch.length;
      ctx.lineWidth = Math.max(branch.width, 0.6);
      ctx.beginPath();
      ctx.moveTo(from.endX, from.endY);
      ctx.lineTo(branch.endX, branch.endY);
      ctx.stroke();
    }
    const sleeper = night && present.find(({ move }) => move.roosts);
    if (sleeper) drawAnimal(sleeper, branches[ROOST]);
    for (const accent of [false, true]) {
      ctx.fillStyle = accent ? ochre : green;
      ctx.globalAlpha = accent ? 0.75 : 0.6;
      ctx.beginPath();
      for (const leaf of leaves) {
        if (leaf.rank > season.leaves || leaf.tint < season.blossom !== accent) continue;
        const branch = branches[leaf.branch];
        const x = branch.endX + leaf.x + push * 2, y = branch.endY + leaf.y;
        const turn = leaf.turn + Math.sin(time * 3 + leaf.x) * 0.25 * (0.3 + push);
        ctx.moveTo(x + Math.cos(turn) * leaf.size, y + Math.sin(turn) * leaf.size);
        ctx.ellipse(x, y, leaf.size, leaf.size * 0.55, turn, 0, TAU);
      }
      ctx.fill();
    }
  };

  // Spring only: a koel singing in the tree, and bees around the blossom.
  const perch = branches.findIndex((branch) => branch.depth === 5);
  const drawKoel = () => {
    const x = branches[perch].endX, y = branches[perch].endY;
    const song = Math.max(0, Math.sin(time * 1.6)) * 1.5;
    ctx.fillStyle = green;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(x - 19, y - 16 - song); // beak
    ctx.quadraticCurveTo(x - 14, y - 25 - song, x - 7, y - 19 - song);
    ctx.quadraticCurveTo(x + 6, y - 17, x + 9, y - 6);
    ctx.lineTo(x + 25, y + 13); // tail
    ctx.lineTo(x + 18, y + 15);
    ctx.lineTo(x + 4, y + 1);
    ctx.quadraticCurveTo(x - 11, y + 1, x - 12, y - 13 - song);
    ctx.fill();
  };
  const drawBees = () => {
    ctx.fillStyle = green;
    for (let i = 0; i < 7; i++) {
      const x = 215 + i * 24 + Math.sin(time * 0.7 + i * 2.1) * 30, y = 300 + Math.sin(time * 1.1 + i * 1.7) * 34 - i * 6;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.ellipse(x, y, 2.6, 1.7, 0.3, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.ellipse(x, y - 2.6, 1.3, 2.2 + Math.sin(time * 30 + i), 0.4, 0, TAU);
      ctx.fill();
    }
  };

  // How each animal moves, measured on its own 300-unit-high drawing.
  // Mostly they are still, as animals are. Now and then one looks up, feeds,
  // or lifts its trunk. Only the blackbuck walk, and nothing turns around:
  // a flat drawing cannot do that truthfully.
  // faces: 1 if it is drawn facing right. Where legs are listed, the drawn ones
  // are cut away and replaced by jointed ones: [hip x, hip y, upper, lower,
  // thickness of each, which way the joint bends, place in the walk]. Between
  // steps each foot stays planted while the body passes over it.
  // poses: neck angle in degrees (more is further down), or the bends of a trunk.
  // habits: what it does between rests, as [pose, seconds] one after another.
  // speed is in body heights a second. At night most of them sleep.
  const box = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
  const MOVES = {
    blackbuck: {
      faces: -1, width: 331, cut: [box(-9, 202, 340, 310)], stride: 150, lift: 20, speed: 0.3,
      poses: { rest: [0], up: [-14], feed: [48] },
      habits: [[['feed', 11], ['up', 4]], [['feed', 7], ['up', 3], ['feed', 8]], [['up', 6]]],
      legs: [[150, 176, 62, 66, 22, 9, -1, 0.25], [278, 168, 66, 70, 34, 10, 1, 0], [142, 176, 62, 66, 22, 9, -1, 0.75], [286, 168, 66, 70, 34, 10, 1, 0.5]],
      neck: { shape: [[-9, -9], [126, -9], [120, 123], [74, 172], [-9, 172]], at: [98, 148], round: 27 },
    },
    elephant: {
      faces: 1, width: 420, cut: [], wakeful: true,
      // Bends along the trunk, root to tip: 0 hangs down, 1.6 points ahead, 3.1 points up.
      trunk: { shape: [[336, 124], [384, 124], [416, 186], [416, 218], [336, 218]], at: [363, 118], length: 158, root: 41, tip: 12 },
      poses: { rest: [0, 0, 0.12, 0.7], smell: [0.55, 1.5, 2.3, 1.7], reach: [0.12, 0.2, 0.15, 1.1], eat: [0.2, -0.1, -1.5, -2.9] },
      habits: [[['smell', 5]], [['reach', 4], ['eat', 3.5]], [['reach', 4], ['eat', 3.5], ['reach', 3], ['eat', 3.5]]],
      tail: { shape: [[-9, 116], [23, 116], [28, 135], [22, 182], [-9, 182]], at: [21, 122], round: 4 },
    },
    goose: {
      faces: -1, width: 239, cut: [box(60, 236, 200, 310)], toes: 24, sits: 52,
      poses: { rest: [4], up: [-3], feed: [112] },
      habits: [[['feed', 7]], [['up', 5]], [['feed', 5], ['up', 3], ['feed', 5]]],
      legs: [[128, 218, 38, 50, 14, 8, 1, 0], [136, 218, 38, 50, 14, 8, 1, 0.5]],
      neck: { shape: [[-9, -9], [95, -9], [95, 122], [82, 128], [22, 128], [-9, 100]], at: [55, 126], round: 28 },
    },
    crane: {
      faces: -1, width: 256, cut: [box(84, 176, 150, 310)], toes: 24, oneLeg: true,
      poses: { rest: [2], up: [-5], feed: [100] },
      habits: [[['up', 5]], [['feed', 6]], [['feed', 5], ['up', 4]]],
      legs: [[122, 166, 68, 70, 10, 6, 1, 0], [128, 166, 68, 70, 10, 6, 1, 0.5]],
      neck: { shape: [[-9, -9], [99, -9], [99, 62], [63, 69], [35, 69], [-9, 60]], at: [50, 68], round: 11 },
    },
    peafowl: {
      faces: 1, width: 759, cut: [box(505, 184, 620, 310)], toes: 30, roosts: true,
      // The Indian peacock's colours, tail to head: [place across the drawing, colour].
      colours: [[0, '#8a7a2a'], [90, '#4f8a3c'], [300, '#2f7d4a'], [430, '#5c8a3a'], [500, '#a98d5f'], [575, '#8c7350'], [610, '#1f5fb0'], [759, '#1a3f9c']],
      shins: '#6d6154',
      eyes: [[48, 28], [40, 62], [86, 42], [82, 72], [124, 52], [138, 78], [170, 62], [192, 88], [222, 70], [252, 93], [282, 72], [304, 98], [340, 76], [362, 104], [396, 86], [420, 112]],
      poses: { rest: [-38], up: [-58], feed: [4] },
      habits: [[['up', 5]], [['feed', 5]], [['feed', 4], ['up', 4]]],
      legs: [[556, 172, 60, 72, 20, 9, -1, 0], [564, 172, 60, 72, 20, 9, -1, 0.5]],
      neck: { shape: [[640, 120], [780, 100], [780, 230], [620, 230], [622, 184]], at: [632, 153], round: 30 },
    },
  };
  const outline = (parts) => {
    const path = new Path2D();
    for (const [first, ...rest] of parts) {
      path.moveTo(...first);
      for (const point of rest) path.lineTo(...point);
      path.closePath();
    }
    return path;
  };
  for (const move of Object.values(MOVES)) {
    move.turning = [move.neck, move.tail].filter(Boolean);
    for (const part of move.turning) part.clip = outline([part.shape]);
    // Everything except the parts that move on their own.
    move.holes = [...move.cut, ...[...move.turning, move.trunk].filter(Boolean).map(({ shape }) => shape)].map((shape) => outline([box(-50, -50, 850, 350), shape]));
  }

  const animals = [...scene.querySelectorAll('[data-animal]')].map((group) => {
    const [name, x, ground, height, turned] = group.dataset.animal.split(' ');
    const move = MOVES[name];
    return {
      move, group, season: group.parentElement, shape: new Path2D(group.querySelector('path').getAttribute('d')),
      home: +x, ground: +ground, size: height / 300,
      side: turned === 'true' ? -1 : 1, // 1: the way it was drawn
    };
  });
  const settle = (animal, i) => {
    const { rest } = animal.move.poses;
    Object.assign(animal, { x: animal.home, left: 0, pace: 0, walk: 0, plan: [], wait: 3 + i * 4 });
    Object.assign(animal, { pose: 'rest', bends: [...rest], drift: rest.map(() => 0) });
  };
  animals.forEach(settle);
  const asleep = ({ move }) => night && !move.wakeful;

  const live = (animal, step) => {
    const { move } = animal;
    const ahead = animal.side * move.faces;
    animal.wait -= step;
    if (!asleep(animal) && animal.wait < 0 && !animal.left) {
      if (animal.plan.length) {
        [animal.pose, animal.wait] = animal.plan.shift();
      } else if (animal.pose === 'rest') {
        animal.plan = [...move.habits[Math.floor(Math.random() * move.habits.length)]];
      } else {
        animal.pose = 'rest';
        animal.wait = 6 + Math.random() * 9;
        if (move.speed) {
          animal.left = 45 + Math.random() * 90; // a short stroll, then it stops again
          animal.wait = 1.5;
        }
      }
    }
    if (animal.left && animal.wait < 0) {
      animal.pace += (Math.min(1, 0.2 + animal.left / 12) - animal.pace) * Math.min(1, step * 2.5);
      const gone = animal.pace * move.speed * 300 * step; // in the drawing's own units
      animal.x += gone * animal.size * ahead;
      animal.walk = (animal.walk + gone / move.stride) % 1;
      animal.left = Math.max(0, animal.left - gone * animal.size);
      // Out of the picture on one side; after a while one comes in on the other.
      const edge = 80;
      if ((animal.x - W / 2) * ahead > W / 2 + edge) {
        animal.x = ahead > 0 ? -edge : W + edge;
        animal.left = 150 + Math.random() * 120;
        animal.wait = 5 + Math.random() * 10;
      }
      if (!animal.left) animal.wait = 1.5;
    } else {
      animal.pace *= Math.max(0, 1 - step * 4);
      if (animal.pace < 0.01) animal.pace = 0;
    }
    // Ease towards the pose: slow to begin, slow to end, no overshoot.
    const pull = 2;
    move.poses[animal.pose].forEach((goal, i) => {
      animal.drift[i] += ((goal - animal.bends[i]) * pull - 2 * animal.drift[i]) * pull * step;
      animal.bends[i] += animal.drift[i] * step;
    });
  };

  // Where a foot is, measured from below the hip, at one moment of the walk.
  const STANCE = 0.62;
  const footAt = (moment, { stride = 0, lift = 0 }) => {
    const reach = (stride * STANCE) / 2;
    if (moment < STANCE) return [reach * (1 - (2 * moment) / STANCE), 0];
    const t = (moment - STANCE) / (1 - STANCE);
    return [-reach * Math.cos(Math.PI * t), -lift * Math.sin(Math.PI * t)];
  };

  // Rings of the eyes on a peacock's train: bronze, turquoise, deep blue.
  const RINGS = [['#c08a34', 13], ['#35b0a8', 8.5], ['#1d2a78', 4.5]];

  // A trunk has no bones, so it bends all along its length.
  const drawTrunk = ({ at, length, root, tip }, bends) => {
    const PARTS = 18;
    const upper = [], lower = [];
    let [x, y] = at;
    for (let i = 0; i <= PARTS; i++) {
      const place = (i / PARTS) * (bends.length - 1), k = Math.min(Math.floor(place), bends.length - 2);
      const bend = bends[k] + (bends[k + 1] - bends[k]) * (place - k);
      const half = (root + (tip - root) * (i / PARTS) ** 0.7) / 2;
      upper.push([x + Math.cos(bend) * half, y - Math.sin(bend) * half]);
      lower.unshift([x - Math.cos(bend) * half, y + Math.sin(bend) * half]);
      x += (Math.sin(bend) * length) / PARTS;
      y += (Math.cos(bend) * length) / PARTS;
    }
    ctx.lineWidth = 4; // rounds the tip
    ctx.beginPath();
    for (const point of [...upper, ...lower]) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawAnimal = (animal, roost) => {
    const { move, shape, size } = animal;
    const { faces, width } = move;
    const sleeping = asleep(animal);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = ctx.strokeStyle = animal.coat;
    if (move.shins) ctx.fillStyle = ctx.strokeStyle = night ? animal.coat : move.shins;
    ctx.lineJoin = 'round';
    if (roost) {
      // Asleep on a branch, with the train hanging down behind.
      ctx.translate(roost.endX, roost.endY);
      ctx.rotate(-0.95);
      ctx.scale(size * 0.62, size * 0.62);
      ctx.translate(-560, -190);
    } else {
      ctx.translate(animal.x, animal.ground);
      ctx.scale(size * animal.side, size);
      ctx.translate(-width / 2, -300);
    }
    const sit = sleeping && !roost ? (move.sits ?? 0) : 0;
    const bob = sit + Math.sin(animal.walk * TAU * 2) * 2.5 * animal.pace;

    if (!roost) {
      move.legs?.forEach(([hipX, hipY, upper, lower, thick, thin, bend, place], i) => {
        const [stepX, stepY] = footAt((animal.walk + place) % 1, move);
        const stand = move.legs.length > 2 ? (i < 2 ? -7 : 7) : i ? 5 : -5;
        let x = hipX + (stand + (stepX * faces - stand) * animal.pace);
        let y = 297 - thin / 2 + stepY * animal.pace;
        const tucked = sleeping && move.oneLeg && i === 1; // cranes sleep on one leg
        if (tucked) { x = hipX - 8 * faces; y = 214; }
        const hip = hipY + bob;
        const apart = Math.min(Math.hypot(x - hipX, y - hip), upper + lower - 0.5);
        const lean = Math.atan2(y - hip, x - hipX);
        const joint = Math.acos(Math.max(-1, Math.min(1, (upper * upper + apart * apart - lower * lower) / (2 * upper * apart))));
        // bend 1: the joint points back, as in a bird's or a hind leg. -1: forward.
        const back = lean + joint * bend * faces;
        const kneeX = hipX + Math.cos(back) * upper, kneeY = hip + Math.sin(back) * upper;
        const footX = hipX + Math.cos(lean) * apart, footY = hip + Math.sin(lean) * apart;
        const slant = Math.atan2(kneeY - hip, kneeX - hipX) + Math.PI / 2;
        const dx = Math.cos(slant) / 2, dy = Math.sin(slant) / 2;
        ctx.beginPath(); // the thigh narrows towards the joint
        ctx.moveTo(hipX + dx * thick, hip + dy * thick);
        ctx.lineTo(kneeX + dx * thin, kneeY + dy * thin);
        ctx.lineTo(kneeX - dx * thin, kneeY - dy * thin);
        ctx.lineTo(hipX - dx * thick, hip - dy * thick);
        ctx.fill();
        ctx.lineWidth = thin;
        ctx.beginPath();
        ctx.moveTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        if (move.toes && !tucked) ctx.lineTo(footX + move.toes * faces, footY + 2);
        ctx.stroke();
      });
    }

    ctx.translate(0, bob);
    if (move.colours && !night) { // moonlight is too dim to show colour
      ctx.fillStyle = ctx.createLinearGradient(0, 0, width, 0);
      for (const [place, colour] of move.colours) ctx.fillStyle.addColorStop(place / width, colour);
    }
    ctx.save();
    for (const hole of move.holes) ctx.clip(hole, 'evenodd');
    ctx.fill(shape);
    if (move.eyes) {
      ctx.clip(shape);
      ctx.globalAlpha = night ? 0.3 : 1;
      for (const [colour, radius] of RINGS) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        for (const [x, y] of move.eyes) {
          ctx.moveTo(x + radius * 1.25, y);
          ctx.ellipse(x, y, radius * 1.25, radius, 0, 0, TAU);
        }
        ctx.fill();
      }
    }
    ctx.restore();
    for (const part of move.turning) {
      // The neck nods a little with each step. The tail flicks now and then.
      const nod = Math.sin(animal.walk * TAU * 2) * 4 * animal.pace;
      const flick = Math.sin(time * 2.4) * 15 * Math.max(0, Math.sin(time * 0.31 + animal.home));
      const degrees = part === move.neck ? animal.bends[0] + nod : flick;
      ctx.save();
      ctx.beginPath(); // a round joint, so no gap opens
      ctx.arc(...part.at, part.round, 0, TAU);
      ctx.fill();
      ctx.translate(...part.at);
      ctx.rotate((degrees * faces * Math.PI) / 180);
      ctx.translate(-part.at[0], -part.at[1]);
      ctx.clip(part.clip);
      ctx.fill(shape);
      ctx.restore();
    }
    if (move.trunk) drawTrunk(move.trunk, animal.bends);
    ctx.restore();
  };

  // Heights of what grows in the field, in the same units as the picture.
  const TALL = { grass: 40, stubble: 17, kasha: 74, rice: 52, cane: 78 };
  const drawField = () => {
    const kind = season.field;
    // Far to near: plants behind an animal first, then the animal, then those in front.
    const waiting = present.filter(({ move }) => !(night && move.roosts)).sort((a, b) => a.ground - b.ground);
    field.forEach((plant, i) => {
      while (waiting.length && waiting[0].ground < plant.y) drawAnimal(waiting.shift());
      if ((kind === 'kasha' || kind === 'rice') && i % 3 === 0) return;
      if (kind === 'cane' && i % 4) return;
      const { x, y, size } = plant;
      if (kind === 'kasha' && x > 318 && x < 470 && y < 464) return; // a clearing for the geese
      if ((y > 430 && x > 236 && x < 360) || (y > 404 && x > 246 && x < 342) || (y > 378 && x > 258 && x < 328) || (y > 356 && x > 288 && x < 318)) return; // keep the river clear
      if ((kind === 'rice' || kind === 'cane') && x > 106 && x < 154 && y > 428) return; // a clearing for the winter fire
      if (kind === 'grass' && season.air === 'rain' && x > 455 && x < 715 && y < 456) return; // and for the peafowl
      const h = TALL[kind] * plant.height * size;
      const stiff = kind === 'cane' ? 0.25 : kind === 'stubble' ? 0.6 : 0.75;
      const bend = (plant.lean + gust(x) * stiff) * h * 0.6;
      const topX = x + bend, topY = y - h + Math.abs(bend) * 0.3;
      stroke(i % 5 ? green : ochre, 1.5 * size, 0.35 + size * 0.45);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x, y - h * 0.6, topX, topY);

      if (kind === 'grass' || kind === 'stubble') {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x - 3 * size, y - h * 0.4, topX - 11 * size, topY + h * 0.35);
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 4 * size, y - h * 0.3, topX + 9 * size, topY + h * 0.5);
        ctx.stroke();
      } else if (kind === 'rice') {
        const droop = 17 * size, side = bend < -2 ? -1 : 1;
        ctx.quadraticCurveTo(topX + side * droop * 0.7, topY - 4 * size, topX + side * droop, topY + droop);
        ctx.stroke();
        ctx.fillStyle = ochre;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        for (let k = 1; k <= 6; k++) {
          const t = k / 6;
          const gx = topX + side * droop * t, gy = topY + droop * t * t - 3 * size * (1 - t);
          ctx.moveTo(gx + 2 * size, gy + 2);
          ctx.ellipse(gx, gy + 2, 1.5 * size, 3 * size, side * -0.5, 0, TAU);
        }
        ctx.fill();
      } else if (kind === 'kasha') {
        ctx.stroke();
        // White plumes: many fine hairs leaning with the wind.
        stroke(white, 0.9, 0.85);
        ctx.beginPath();
        for (let k = 0; k < 11; k++) {
          const t = k / 11;
          const px = topX - bend * 0.35 * t, py = topY + t * 27 * size;
          const reach = (4 + t * 6) * size;
          ctx.moveTo(px, py);
          ctx.quadraticCurveTo(px + reach * 0.6, py - 5 * size, px + reach + gust(x) * 6 * size, py - 4 * size);
          ctx.moveTo(px, py);
          ctx.quadraticCurveTo(px - reach * 0.4, py - 5 * size, px - reach * 0.6 + gust(x) * 5 * size, py - 8 * size);
        }
        ctx.stroke();
      } else {
        for (let k = 0; k < 5; k++) {
          const side = k % 2 ? 1 : -1, reach = (15 + k * 3) * size;
          const base = topY + k * 7 * size;
          ctx.moveTo(topX - bend * k * 0.06, base);
          ctx.quadraticCurveTo(topX + side * reach * 0.5, base - 14 * size, topX + side * reach + gust(x) * 9 * size, base + 3 * size);
        }
        ctx.stroke();
      }
    });
  };

  const drawMist = () => {
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    for (const bank of mist.slice(0, season.mist)) {
      const x = ((bank.x + time * 5 * (0.5 + season.wind)) % (W + 600)) - 300;
      for (let k = 1; k <= 6; k++) {
        ctx.globalAlpha = 0.09;
        ctx.beginPath();
        ctx.ellipse(x, bank.y, (bank.width * k) / 6, (17 * k) / 6, 0, 0, TAU);
        ctx.fill();
      }
    }
  };

  const drawBirds = () => {
    const leadX = ((time * 15 + 250) % (W + 400)) - 60;
    stroke(green, 1.4, 0.8);
    ctx.beginPath();
    for (const bird of birds.slice(0, season.birds)) {
      const x = leadX + bird.x, y = 74 + bird.y + Math.sin(time * 0.5) * 6;
      const wing = Math.sin(time * 5 + bird.phase) * 4;
      ctx.moveTo(x - 7, y - wing);
      ctx.quadraticCurveTo(x - 3, y - 2 - wing * 0.4, x, y);
      ctx.quadraticCurveTo(x + 3, y - 2 - wing * 0.4, x + 7, y - wing);
    }
    ctx.stroke();
  };

  const drawAir = (step) => {
    ctx.fillStyle = ochre;
    for (const bit of air.slice(0, season.count)) {
      const push = gust(bit.x);
      const fall = { petal: 20, dust: 3, rain: 520, fluff: 5 }[season.air];
      const drift = { petal: 85, dust: 170, rain: 190, fluff: 70 }[season.air];
      bit.x += push * drift * bit.z * step;
      bit.y += (fall * bit.z + (season.air === 'rain' ? 0 : Math.sin(time * 1.7 + bit.phase) * 14)) * step;
      if (bit.y > H) { bit.y = -10; bit.x = Math.random() * W; }
      if (bit.y < -20) bit.y = H * 0.8;
      if (bit.x > W + 20) { bit.x = -20; bit.y = Math.random() * H * 0.9; }
      if (bit.x < -40) bit.x = W;

      if (season.air === 'rain') {
        stroke(ochre, 1, 0.42 * bit.z);
        ctx.beginPath();
        ctx.moveTo(bit.x, bit.y);
        ctx.lineTo(bit.x - push * 7 * bit.z, bit.y - 19 * bit.z);
        ctx.stroke();
      } else if (season.air === 'dust') {
        stroke(ochre, 1, 0.38 * bit.z);
        ctx.beginPath();
        ctx.moveTo(bit.x, bit.y);
        ctx.quadraticCurveTo(bit.x - 14, bit.y + Math.sin(time + bit.phase) * 5, bit.x - 34 * bit.z, bit.y);
        ctx.stroke();
      } else if (season.air === 'fluff') {
        ctx.fillStyle = white;
        ctx.globalAlpha = 0.6 * bit.z;
        ctx.beginPath();
        ctx.arc(bit.x, bit.y, 1.5 * bit.z, 0, TAU);
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.8 * bit.z;
        ctx.beginPath();
        ctx.ellipse(bit.x, bit.y, 3.6 * bit.z, 1.2 + Math.abs(Math.sin(time * 2 + bit.phase)) * 1.4, time * 0.8 + bit.phase, 0, TAU);
        ctx.fill();
      }
    }
  };

  const draw = (step = 0) => {
    const { width, height } = canvas;
    const scale = Math.max(width / W, height / H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // Same fit as preserveAspectRatio="xMidYMax slice" on the drawing below.
    ctx.setTransform(scale, 0, 0, scale, (width - W * scale) / 2, height - H * scale);
    ctx.lineCap = 'round';
    if (step) for (const animal of present) live(animal, step);
    drawMist();
    drawBirds();
    drawWires();
    drawTree();
    if (season === SEASONS.vasanta) {
      drawKoel(); // koels sing by night too
      if (!night) drawBees();
    }
    drawField();
    drawAir(step);
  };

  const refresh = () => {
    const chosen = document.documentElement.dataset.season;
    const name = SEASONS[chosen] ? chosen : 'hemanta';
    season = SEASONS[name];
    const style = getComputedStyle(canvas);
    present = animals.filter((animal) => animal.season.classList.contains(name));
    for (const animal of present) animal.coat = getComputedStyle(animal.group).fill;
    steel = getComputedStyle(scene.querySelector('.wires')).stroke;
    green = style.color;
    ochre = style.textDecorationColor;
    white = style.outlineColor;
    const theme = document.documentElement.dataset.theme;
    night = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const now = name + night;
    if (now !== shown) present.forEach(settle);
    shown = now;
    draw();
  };
  const resize = () => {
    const sharpness = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * sharpness);
    canvas.height = Math.round(canvas.clientHeight * sharpness);
    draw();
  };

  // Moving and resting
  let blowing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, frame = 0, last = 0;
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 30) return; // about 30 pictures a second is enough, and kind to batteries
    const step = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += step;
    draw(step);
  };
  const button = document.querySelector('.wind-toggle');
  const update = () => {
    cancelAnimationFrame(frame);
    if (blowing && visible) frame = requestAnimationFrame(loop);
    button.textContent = blowing ? 'Still the wind' : 'Let the wind blow';
  };
  button.hidden = false;
  button.addEventListener('click', () => { blowing = !blowing; update(); });

  scene.classList.add('windy');
  refresh();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(scene);
  new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ['data-season', 'data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh);
})();

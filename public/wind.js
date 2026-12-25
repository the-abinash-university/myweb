// The wind in the home page landscape. Seasons.astro draws the land and towers;
// this file draws what moves: the tree, the field, the wires, and the air.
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

  let season, green, ochre, white, night;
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
      stroke(green, x2 < 560 ? 1.1 : 0.7, 0.75);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(middle + swing, (y1 + y2) / 2 + sag - swing * 0.5, x2, y2);
      ctx.stroke();
    }
  };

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

  // Heights of what grows in the field, in the same units as the picture.
  const TALL = { grass: 40, stubble: 17, kasha: 74, rice: 52, cane: 78 };
  const drawField = () => {
    const kind = season.field;
    field.forEach((plant, i) => {
      if ((kind === 'kasha' || kind === 'rice') && i % 3 === 0) return;
      if (kind === 'cane' && i % 4) return;
      const { x, y, size } = plant;
      if (kind === 'kasha' && x > 325 && x < 462 && y < 462) return; // a clearing for the geese
      if (kind === 'grass' && season.air === 'rain' && x > 555 && x < 725 && y < 452) return; // and for the peafowl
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
    season = SEASONS[document.documentElement.dataset.season] ?? SEASONS.hemanta;
    const style = getComputedStyle(canvas);
    green = style.color;
    ochre = style.textDecorationColor;
    white = style.outlineColor;
    const theme = document.documentElement.dataset.theme;
    night = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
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

// Hindu temple engineering, drawn in lines behind the pages. Everything here is
// geometry worked out at build time: simplified, and not to scale.
// Each drawing fills a square of 1000 by 1000 and returns SVG.
export type Point = readonly [x: number, y: number];

export const n = (value: number) => +value.toFixed(1);
const line = (points: readonly Point[]) => 'M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');
export const shape = (points: readonly Point[]) => line(points) + 'Z';
export const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;
export const path = (...d: string[]) => `<path vector-effect="non-scaling-stroke" d="${d.join('')}"/>`;
export const range = (count: number) => Array.from({ length: count }, (_, i) => i);
export const mirror = (right: readonly Point[]): Point[] =>
  [...right, ...[...right].reverse().map(([x, y]): Point => [-x, y])];
const at = (x: number, y: number, scale: number, body: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})">${body}</g>`;

// The pot that crowns a temple.
const finial = (y: number, size: number) =>
  shape(mirror([[0, y - 3.2 * size], [0.3 * size, y - 2.1 * size], [size, y - 1.4 * size], [0.9 * size, y - 0.7 * size], [0.35 * size, y - 0.3 * size], [0.7 * size, y]]));

// Khajuraho: one curve, repeated at many sizes.
function spire() {
  const halfWidth = (t: number) => 180 * (1 - 0.2 * t - 0.6 * t ** 2.4);
  const steps = range(17).map((i) => i / 16);
  const one = path(
    shape(mirror(steps.map((t): Point => [halfWidth(t), -620 * t]))),
    ...steps.slice(1, 16).map((t) => line([[-halfWidth(t), -620 * t], [halfWidth(t), -620 * t]])),
    ...[-0.45, 0.45].map((side) => line(steps.map((t): Point => [side * halfWidth(t), -620 * t]))),
    shape(mirror([[26, -620], [26, -634], [52, -642], [58, -654], [52, -666], [20, -672]])),
    finial(-672, 15),
  );
  const row = (scale: number, ...xs: number[]) => xs.map((x) => `<use href="#spire" transform="translate(${500 + x} 850) scale(${scale})"/>`).join('');
  const plinth = [[232, 0, 26], [246, 26, 12], [238, 38, 30], [258, 68, 14], [272, 82, 68]];
  return (
    `<defs><g id="spire">${one}</g></defs>` +
    row(1, 0) + row(0.74, -78, 78) + row(0.8, 0) + row(0.52, -138, 138) + row(0.56, -62, 62) + row(0.6, 0) +
    row(0.32, -178, 178) + row(0.36, -108, 108) + row(0.38, -42, 42) + row(0.4, 0) +
    row(0.19, -200, -150, -100, -50, 50, 100, 150, 200) + row(0.22, 0) +
    plinth.map(([w, y, h]) => path(box(500 - w, 850 + y, 2 * w, h))).join('')
  );
}

// Thanjavur: a square tower that narrows evenly, storey by storey.
function tower() {
  const storeys = range(13).map((i) => {
    const w = 206 - i * 11.4;
    const y = 800 - i * 42;
    const count = Math.max(3, 9 - Math.floor(i / 2));
    const gap = (2 * w) / count;
    const shrines = range(count).map((k) => {
      const x = 500 - w + gap * (k + 0.5);
      const half = gap * 0.32;
      return `M${n(x - half)} ${y - 9}v-14q0 ${n(-half)} ${n(half)} ${n(-half)}t${n(half)} ${n(half)}v14z`;
    });
    return path(box(500 - w, y - 42, 2 * w, 42), box(500 - w - 6, y - 9, 2 * w + 12, 9), ...shrines);
  });
  const walls = [800, 885].map((y) =>
    path(
      box(290, y, 420, 85),
      box(282, y, 436, 12),
      ...range(7).flatMap((k) => [box(311 + k * 58, y + 26, 30, 59), box(318 + k * 58, y + 36, 16, 49)]),
    ),
  );
  const crown =
    path(box(452, 230, 96, 24)) +
    at(500, 230, 1, path(shape(mirror([[50, 0], [68, -14], [66, -40], [46, -66], [20, -82]])), 'M-24 0Q-26 -50 -8 -82M24 0Q26 -50 8 -82', finial(-82, 13)));
  return [...walls].reverse().join('') + path(box(270, 970, 460, 30)) + storeys.join('') + crown;
}

// Konark: eight broad spokes, eight thin ones, and a beaded rim.
function wheel() {
  const spoke = path(
    shape([[-9, -92], [-26, -225], [-9, -372], [9, -372], [26, -225], [9, -92]]),
    circle(0, -225, 36), circle(0, -225, 26), circle(0, -225, 8),
  );
  const thin = path(box(-3.5, -372, 7, 280), circle(0, -300, 8), circle(0, -160, 8));
  const turned = (body: string, from: number) =>
    range(8).map((i) => `<g transform="translate(500 500) rotate(${from + i * 45})">${body}</g>`).join('');
  const around = (count: number, radius: number, size: number) =>
    range(count).map((i) => {
      const angle = (2 * Math.PI * i) / count;
      return circle(500 + radius * Math.cos(angle), 500 + radius * Math.sin(angle), size);
    });
  return (
    path(circle(500, 500, 455), circle(500, 500, 440)) +
    path(circle(500, 500, 400), circle(500, 500, 372), ...around(72, 420, 11)) +
    turned(thin, 22.5) + turned(spoke, 0) +
    path(circle(500, 500, 92)) + path(circle(500, 500, 76), ...around(16, 84, 4)) + path(circle(500, 500, 40), circle(500, 500, 18))
  );
}

// Modhera: flights of steps between terraces, down to the water.
function tank() {
  const flight = (x: number, y: number) => {
    const right = range(6).flatMap((i): Point[] => [[10 + i * 9, -96 + i * 16], [10 + i * 9, -80 + i * 16]]);
    return at(x, y, 1, path(shape(mirror(right)), ...range(5).map((i) => line([[-10 - i * 9, -80 + i * 16], [10 + i * 9, -80 + i * 16]]))));
  };
  const shrine = (x: number, y: number) =>
    at(x, y, 1, path(box(-13, -34, 26, 34), box(-6, -24, 12, 24), shape(mirror([[17, -34], [12, -46], [5, -62], [0, -70]]))));
  return range(8).map((row) => {
    const y = 125 * (row + 1);
    const shift = row % 2 ? 62.5 : 0;
    return (
      path(line([[0, y], [1000, y]]), line([[0, y - 6], [1000, y - 6]])) +
      range(9).map((i) => flight(i * 125 + shift, y - 6) + (row % 2 ? '' : shrine(i * 125 + 62.5, y - 6))).join('')
    );
  }).join('');
}

// The square of 64: rings of squares around the centre.
function plan() {
  const side = 105;
  const edge = 500 - 4 * side;
  const grid = range(9).flatMap((i) => [
    line([[edge + i * side, edge], [edge + i * side, 1000 - edge]]),
    line([[edge, edge + i * side], [1000 - edge, edge + i * side]]),
  ]);
  const rings = [1, 2, 3, 4].map((k) => box(500 - k * side - 6, 500 - k * side - 6, 2 * k * side + 12, 2 * k * side + 12));
  const petals = (count: number, inner: number, outer: number) =>
    range(count).map((i) => {
      const angle = (2 * Math.PI * i) / count;
      const p = (r: number, turn: number) => `${n(500 + r * Math.cos(angle + turn))} ${n(500 + r * Math.sin(angle + turn))}`;
      const half = Math.PI / count;
      return `M${p(inner, -half)}Q${p(outer * 0.86, -half)} ${p(outer, 0)}Q${p(outer * 0.86, half)} ${p(inner, half)}`;
    });
  return (
    path(...grid, ...rings, line([[edge, edge], [1000 - edge, 1000 - edge]]), line([[1000 - edge, edge], [edge, 1000 - edge]])) +
    path(box(500 - side, 500 - side, 2 * side, 2 * side)) +
    path(circle(500, 500, 96), ...petals(16, 62, 94), ...petals(8, 30, 60), circle(500, 500, 28), circle(500, 500, 10))
  );
}

// Delhi: one iron pillar, with its inscription.
function pillar() {
  const words = range(6).map((row) => range(9).map((i) => `M${n(476 + i * 5.4)} ${640 + row * 10}v5`).join('')).join('');
  return (
    path(box(330, 976, 340, 24), box(370, 952, 260, 24), box(410, 932, 180, 20)) +
    path(shape([[471, 932], [478, 230], [522, 230], [529, 932]]), words) +
    path(shape([[478, 230], [468, 196], [474, 160], [526, 160], [532, 196], [522, 230]]), ...[-15, -5, 5, 15].map((x) => `M${500 + x} 230Q${500 + x * 1.5} 196 ${500 + x} 160`)) +
    [[150, 34], [140, 30], [130, 34], [120, 30], [110, 36]].map(([y, w]) => path(box(500 - w, y, 2 * w, 10))).join('') +
    path(box(470, 72, 60, 38))
  );
}

// Rameswaram: pillars in two rows, going on until they meet.
function corridor() {
  const [cx, cy] = [500, 500];
  const frames = range(16).map((i) => 1.12 / (1 + i * 0.36)).reverse();
  const sides = [-1, 1];
  return frames.map((s, i) => {
    const next = frames[i + 1];
    const p = (x: number, y: number): Point => [cx + x * s, cy + y * s];
    const beam = path(shape([p(-440, -400), p(440, -400), p(440, -360), p(-440, -360)]));
    const pillars = sides.map((side) =>
      path(
        shape([p(side * 440, -360), p(side * 300, -360), p(side * 322, -322), p(side * 352, -296), p(side * 352, 200), p(side * 330, 216), p(side * 330, 280), p(side * 440, 280)]),
        ...[-296, -190, -84, 22, 128, 200].map((y) => line([p(side * 352, y), p(side * 440, y)])),
      ),
    );
    const plinth = sides.map((side) => path(shape([p(side * 440, 280), p(side * 300, 280), p(side * 300, 400), p(side * 440, 400)])));
    const floor = next
      ? path(...sides.map((side) => line([p(side * 300, 400), [cx + side * 300 * next, cy + 400 * next]])), ...sides.map((side) => line([p(side * 300, 280), [cx + side * 300 * next, cy + 280 * next]])))
      : '';
    return floor + beam + pillars.join('') + plinth.join('');
  }).join('');
}

// fit: "tall" shows the whole height of the drawing, "wide" fills the window.
export const temples = {
  spire: { draw: spire, fit: 'tall', note: 'The Kandariya Mahadeva temple at Khajuraho, about 1030. Its 84 small spires climb the great one, each in its likeness.' },
  tower: { draw: tower, fit: 'tall', note: 'The great temple at Thanjavur, finished about 1010. Its granite tower rises more than 60 metres.' },
  wheel: { draw: wheel, fit: 'tall', note: 'One of the 24 stone wheels at Konark, about 1250. The whole temple is a chariot for the Sun.' },
  tank: { draw: tank, fit: 'wide', note: 'The stepped tank at Modhera, 11th century. As the water falls, the steps still reach it.' },
  plan: { draw: plan, fit: 'tall', note: 'The square of 64, a ground plan for temples. The four squares at the centre belong to Brahmā.' },
  pillar: { draw: pillar, fit: 'tall', note: 'The iron pillar of Delhi, raised for Vishnu some 1,600 years ago. It carries Sanskrit verse, and has hardly rusted.' },
  corridor: { draw: corridor, fit: 'wide', note: 'A corridor at Rameswaram, 18th century. About 1,200 pillars, set by hand, in line.' },
} as const;

export type Temple = keyof typeof temples;

// The temple in the home page landscape, seen from the side: porch and halls
// rising to the spire, as at Khajuraho. Its foot is at 0,0; it is 100 tall.
export function templeInLandscape() {
  const curve = (x: number, halfWidth: number, base: number, height: number) => {
    const right = range(11).map((i): Point => {
      const t = i / 10;
      return [halfWidth * (1 - 0.2 * t - 0.6 * t ** 2.4), base - height * t];
    });
    return shape(mirror(right).map(([dx, y]): Point => [x + dx, y]));
  };
  const crown = (x: number, y: number, size: number) =>
    box(x - size, y - 0.6 * size, 2 * size, 0.7 * size) + box(x - 0.35 * size, y - 1.8 * size, 0.7 * size, 1.4 * size);
  const hall = (x: number, w: number, base: number, height: number) =>
    shape([[x - w, base], ...range(5).flatMap((i): Point[] => [[x - w * (1 - i * 0.2), base - (height * i) / 5], [x - w * (1 - i * 0.2), base - (height * (i + 1)) / 5]]), ...range(5).reverse().flatMap((i): Point[] => [[x + w * (1 - i * 0.2), base - (height * (i + 1)) / 5], [x + w * (1 - i * 0.2), base - (height * i) / 5]])]) + crown(x, base - height, w * 0.16);
  return {
    back: curve(-22, 19, -26, 64) + crown(-22, -90, 5) + hall(12, 17, -26, 30) + hall(38, 13, -24, 20) + hall(57, 9, -22, 13),
    front: curve(-37, 9, -26, 36) + crown(-37, -62, 2.4) + curve(-8, 9, -26, 38) + crown(-8, -64, 2.4) + curve(-22, 10, -26, 46) + crown(-22, -72, 2.6) + box(-44, -27, 74, 16) + box(27, -25, 22, 14) + box(49, -23, 3, 12) + box(62, -23, 3, 12),
    base: box(-52, -11, 122, 4) + box(-56, -7, 130, 9) + shape([[74, -7], [74, 2], [92, 2], [92, -1], [86, -1], [86, -3], [80, -3], [80, -5], [77, -5], [77, -7]]),
    door: box(53.5, -21, 7, 10),
  };
}

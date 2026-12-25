// Great temples on the horizon at the foot of the pages. Outlines worked out at
// build time: simplified, and not to scale. Each stands with the middle of its
// foot at 0,0, up to 95 units to either side and 120 tall. The land it needs is
// drawn apart: "far" goes behind the hills, "land" in front of them.
// The captions are in src/content/temples/.
import { snows } from './landscape';
import { box, mirror, n, path, range, shape, type Point } from './temples';

// An outline from [half width, height] pairs, the same on both sides.
const outline = (x: number, foot: number, ...right: Point[]) =>
  shape(mirror(right.map(([w, h]): Point => [w, -h])).map(([dx, dy]): Point => [x + dx, foot + dy]));
const block = (x: number, foot: number, w: number, h: number) => box(x - w, foot - h, 2 * w, h);
const pot = (x: number, foot: number, size: number) =>
  outline(x, foot, [0.7 * size, 0], [0.35 * size, 0.4 * size], [size, size], [0.8 * size, 1.6 * size], [0.25 * size, 2.1 * size], [0, 3.4 * size]);
// Storeys, one above the other: [half width, height] each, with a ledge.
const storeys = (x: number, foot: number, list: readonly Point[]) => {
  let y = foot;
  return list.map(([w, h]) => {
    const one = outline(x, y, [w, 0], [w * 0.95, h * 0.7], [w * 1.05, h * 0.74], [w * 1.05, h * 0.9], [w * 0.9, h]);
    y -= h;
    return one;
  }).join('');
};
// The curved tower of northern India, and the bud of Angkor.
const curved = (x: number, foot: number, w: number, h: number) =>
  outline(x, foot, ...range(11).map((i): Point => [w * (1 - 0.2 * (i / 10) - 0.6 * (i / 10) ** 2.4), (h * i) / 10])) +
  block(x, foot - h + 0.5, w * 0.34, w * 0.2) + pot(x, foot - h - w * 0.15, w * 0.17);
const bud = (x: number, foot: number, w: number, h: number) => {
  const swell = [1, 1.04, 1, 0.9, 0.76, 0.58, 0.36, 0.14];
  return outline(x, foot, ...swell.flatMap((s, i): Point[] => [[w * s, (h * i) / 8], [w * s * 0.93, (h * (i + 0.8)) / 8]]), [0, h * 1.1]);
};
const flag = (x: number, foot: number, h: number) => box(x - 0.4, foot - h, 0.8, h) + `M${x} ${foot - h}l9 2.5l-9 2.5z`;
const layer = (name: string, ...d: string[]) => path(...d).replace('<path', `<path class="${name}"`);

// The Himalaya, behind the temples that stand there.
const range1 = [[-380, -60], [-318, -118], [-286, -100], [-226, -164], [-176, -112], [-140, -128], [-60, -92], [-34, -98], [40, -88], [112, -142], [146, -118], [206, -172], [262, -120], [312, -148], [372, -104], [420, -122], [500, -70]] as const;
const range2 = [[-380, -96], [-330, -134], [-290, -104], [-246, -138], [-190, -98], [-150, -110], [-50, -84], [-20, -90], [60, -90], [96, -112], [120, -104], [184, -180], [193, -168], [203, -177], [272, -108], [330, -136], [390, -98], [430, -112], [500, -84]] as const;
const himalaya = (line: readonly Point[]) => {
  const { rock, snow, shade } = snows(line, -92, 40);
  return layer('far-rock', rock) + layer('far-snow', snow) + layer('far-shade', shade);
};

// Ellora, seen from the side: a hillside of basalt, a court cut straight down
// into it, and the temple left standing in the middle. Entrance to the left.
const ellora = () => {
  const slope: Point[] = [[-290, 22], [-190, -8], [-150, -20], [-118, -31], [-92, -43], [-60, -58], [-28, -70], [6, -84], [40, -93], [72, -103], [104, -110], [124, -117], [168, -122], [214, -112], [262, -106], [310, -88], [360, -78], [420, -54], [500, -40]];
  const cut = slope.filter(([x]) => x >= -118 && x <= 104);
  const bushes = range(26).map((i) => {
    const x = -170 + i * 25 + 9 * Math.sin(i * 5);
    const k = slope.findIndex(([sx]) => sx > x);
    const [[x1, y1], [x2, y2]] = [slope[k - 1], slope[k]];
    const y = y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
    const size = 2.5 + 1.6 * Math.abs(Math.sin(i * 2.3));
    return `M${x - size * 1.6} ${y + 1.5}q0 ${-size} ${size * 0.9} ${-size * 1.1}q${size * 0.7} ${-size} ${size * 1.4} 0q${size} 0 ${size} ${size * 1.2}z`.replace(/\d+\.\d+/g, (d) => (+d).toFixed(1));
  });
  // Seams in the rock, and the marks of water and chisel.
  const seams = [0.2, 0.36, 0.55, 0.74].flatMap((t, row) => cut.slice(1, -1).map(([x, y], i) => box(x + 7 * Math.sin(i * 3 + row), y * (1 - t), 14 + 8 * Math.sin(i + row * 2), 0.8)));
  const streaks = range(30).map((i) => {
    const x = -112 + i * 7.3;
    const top = -34 - ((x + 118) / 222) * 76;
    return box(x, top + 5 + 3 * Math.sin(i * 4), 0.7 + 0.5 * Math.abs(Math.sin(i)), 8 + Math.abs(top) * 0.25 * Math.abs(Math.sin(i * 2.7)));
  });
  const gallery = (x: number, y: number, count: number) => range(count).map((i) => box(x + i * 8, y - 11, 6.2, 11));
  return (
    layer('slope', shape([...slope, [500, 60], [-290, 60]]), ...bushes) +
    layer('wall', shape([[-118, 8], ...cut, [104, 8]])) +
    layer('wall-dark', shape([[104, 8], [104, -110], [124, -117], [124, 8]]), ...seams, ...streaks) +
    layer('pit', ...gallery(-52, -2, 19), ...gallery(12, -20, 11), box(107, -16, 5, 14), box(114, -17, 6, 16))
  );
};

const kailasa = () => {
  const pilasters = (from: number, to: number, y: number, h: number, step: number) => range(Math.floor((to - from) / step) + 1).map((i) => box(from + i * step, y - h, 1.3, h));
  const elephants = range(16).map((i) => {
    const x = -42 + i * 8.4;
    return `M${n(x - 3)} -5v-3.4q0 -2.4 2.4 -2.4h2q2.2 0 2.2 2.6v3.2h-1.6v-2h-3v2z`;
  });
  // One storey of the tower: a wall, a deep eave, and a row of small shrines.
  const storey = (w: number, y: number, h: number, count: number) => ({
    body: block(61, y, w, h) + range(count).map((i) => {
      const half = (w * 2) / count / 2;
      return outline(61 - w + half * (2 * i + 1), y - h + 0.5, [half * 0.8, 0], [half * 0.8, h * 0.28], [half * 0.5, h * 0.6], [0, h * 0.85]);
    }).join(''),
    eave: block(61, y - h + 1.2, w + 1.8, 1.6),
    niches: range(count).map((i) => box(61 - w + ((i + 0.5) * w * 2) / count - 0.9, y - h * 0.68, 1.8, h * 0.5)).join(''),
  });
  const tiers = [storey(22, -44, 10, 7), storey(17.5, -54, 9, 5), storey(13, -63, 8, 5)];
  const lion = (x: number) => `M${x} -42v-3l1 -1.6h1.4l0.6 1.4h2l0.8 1.4v1.8z`;
  const staff = (x: number) => outline(x, 0, [3.6, 0], [3.6, 5], [2.4, 6], [2.2, 40], [3.2, 42], [3.2, 45], [2, 46], [2, 49], [0.5, 50], [0.5, 56], [0, 57]);
  return (
    // the smaller shrines around the tower
    layer('k3', block(90, -14, 7, 16), outline(90, -30, [6, 0], [5, 5], [2, 8], [0, 12]), block(32, -14, 7, 20), outline(32, -34, [6, 0], [5, 5], [2, 8], [0, 12])) +
    // tower and hall
    layer('k1', ...tiers.map(({ body }) => body), block(61, -17, 25, 27), box(-46, -41, 76, 24), box(28, -46, 12, 30), outline(34, -46, [8, 0], [8, 5], [5, 10], [0, 13]),
      outline(61, -71, [8, 0], [8, 3], [10.4, 4.5], [9.8, 9], [6.5, 13], [2, 15.5]), pot(61, -86, 1.7)) +
    // gateway, Nandi pavilion, and the bridges between them
    layer('k1', box(-113, -29, 20, 29), outline(-103, -29, [11, 0], [11, 2], [8, 3], [7, 7], [3, 9]), box(-84, -36, 22, 36), box(-86, -37.5, 26, 2.4), box(-94, -20, 50, 3)) +
    layer('k2', ...tiers.map(({ eave }) => eave), block(61, -42.5, 27, 2.6), box(-48, -42.5, 78, 2.6), box(-115, -30, 24, 2), box(-115, -16, 24, 1.6), box(-86, -19, 26, 1.8), block(61, -69.8, 9.4, 1.4),
      // the lotus and lions on the flat roof
      outline(-10, -42.5, [15, 0], [15, 1.6], [9, 2.6], [5, 4], [0, 5]), lion(-40), lion(-31), lion(6), lion(17)) +
    // the great plinth, carried by elephants
    layer('k2', box(-50, -19, 138, 3), box(-48, -14, 134, 14), box(-51, -3, 140, 5), box(-22, -41, 22, 24), box(-24, -43.4, 26, 2.8)) +
    layer('k1', ...elephants, staff(-55), box(-19, -39, 16, 22)) +
    layer('k3', ...tiers.map(({ niches }) => niches), ...pilasters(-44, -26, -19, 21, 6), ...pilasters(4, 26, -19, 21, 6), ...pilasters(39, 84, -19, 21, 6.2), ...[-38, 10, 22].map((x) => block(x, -22, 1.7, 10)), ...[48.6, 61, 73.4].map((x) => outline(x, -22, [2, 0], [2, 10], [0, 13])),
      box(-80, -32, 5, 10), box(-71, -32, 5, 10), box(-79, -14, 12, 14), box(-107, -26, 8, 8), box(-88, -17, 3, 17)) +
    layer('door', box(-106, -11, 6, 11), box(-14, -34, 6, 15))
  );
};

const angkor = () =>
  layer('back', bud(-34, -36, 8, 34), bud(34, -36, 8, 34), bud(0, -44, 11, 54)) +
  layer('front', bud(-52, -26, 7, 28), bud(52, -26, 7, 28), block(0, -34, 40, 10), block(0, -40, 15, 6), outline(0, -22, [60, 0], [60, 10], [56, 14]), outline(0, -30, [9, 0], [9, 8], [5, 13], [0, 18])) +
  layer('base', block(0, 8, 95, 18), outline(0, -10, [97, 0], [94, 5], [88, 7]), block(0, -16, 66, 8), outline(0, 0, [11, 0], [11, 20], [6, 25], [0, 31]), bud(-86, -14, 6, 12), bud(86, -14, 6, 12)) +
  layer('pit', ...range(12).flatMap((i) => [block(-83 + i * 6, -1, 1.5, 6), block(83 - i * 6, -1, 1.5, 6)])) +
  layer('door', block(0, 2, 3.4, 14));

const prambanan = () => {
  const candi = (x: number, foot: number, k: number) =>
    outline(x, foot, [20 * k, 0], [20 * k, 12 * k], [16 * k, 13 * k], [16 * k, 30 * k], [18 * k, 32 * k], [15 * k, 36 * k], [15 * k, 46 * k], [12 * k, 49 * k], [12 * k, 58 * k], [9 * k, 61 * k], [9 * k, 70 * k], [6 * k, 73 * k], [5 * k, 82 * k], [0, 98 * k]);
  const buds = (x: number, foot: number, k: number) =>
    [[17, 32], [14, 47], [11, 59], [8, 71]].flatMap(([w, h]) => [-1, -0.33, 0.33, 1].map((s) => outline(x + s * w * k, foot - h * k, [2.2 * k, 0], [2.4 * k, 3 * k], [0, 8 * k]))).join('');
  return (
    layer('back', candi(-46, -8, 0.82), candi(46, -8, 0.82), buds(-46, -8, 0.82), buds(46, -8, 0.82)) +
    layer('front', candi(0, -8, 1.12), buds(0, -8, 1.12), candi(-79, -4, 0.42), candi(79, -4, 0.42)) +
    layer('base', block(0, 8, 95, 14), block(0, -5, 66, 5), ...[[0, 1.12], [-46, 0.82], [46, 0.82]].map(([x, k]) => block(x, -8 - 30 * k, 16 * k, 1.6))) +
    layer('door', block(0, -21, 4, 14), block(-46, -18, 2.8, 10), block(46, -18, 2.8, 10))
  );
};

const nyatapola = () => {
  const roofs = [[50, 40], [40, 56], [31, 71], [22, 85], [13, 98]];
  return (
    layer('back', ...roofs.map(([w, h]) => block(0, -h + 8, w * 0.52, 12))) +
    layer('roof', ...roofs.map(([w, h]) => outline(0, -h, [w, -1], [w * 1.02, 1.4], [w * 0.5, 10], [0, 10])), outline(0, -108, [7, 0], [4, 5], [0, 7])) +
    layer('base', ...range(5).map((i) => block(0, 6 - i * 5.6, 56 - i * 7, 5)), block(0, -20, 23, 3)) +
    layer('front', ...range(5).map((i) => block(0, 6 - i * 5.6, 8, 5.6)), ...[-22, -13, 13, 22].map((x) => block(x, -22, 1.4, 17)), pot(0, -114, 1.8)) +
    layer('door', block(0, -22, 4, 12))
  );
};

// Kathmandu: two gilded roofs, and steps down to the river.
const eaves = (foot: number, w: number, h: number, top: number) => outline(0, foot, [w - 2, -0.5], [w, 1.5], [w * 0.62 + top * 0.3, h * 0.5], [top, h]);
const struts = (foot: number, inner: number, outer: number, count: number) =>
  range(count).flatMap((i) => [-1, 1].map((s) => {
    const x = s * inner * ((i + 1) / count);
    const out = s * outer * ((i + 1) / count);
    return shape([[x - 0.7, foot], [x + 0.7, foot], [out + 0.7, foot - 9], [out - 0.7, foot - 9]]);
  }));
const pashupati = () =>
  layer('front', ...[-78, 78].map((x) => block(x, 0, 8, 15)), ...[-60, 60].map((x) => block(x, 0, 5, 10))) +
  layer('roof', ...[-78, 78].flatMap((x) => [outline(x, -14, [14, 0], [14, 1.5], [5, 9], [5, 10]), outline(x, -26, [8, 0], [8, 1.2], [0, 9])]), ...[-60, 60].map((x) => outline(x, -10, [9, 0], [9, 1.5], [0, 10]))) +
  layer('back', ...[-78, 78].map((x) => block(x, -23, 4, 4))) +
  layer('brick', block(0, -6, 26, 28), block(0, -48, 15, 17)) +
  layer('timber', ...struts(-30, 26, 38, 6), ...struts(-59, 14, 22, 4), block(0, -29, 27, 2), block(0, -57, 16, 2), ...[-17, 17].map((x) => block(x, -9, 5, 15))) +
  layer('gold', eaves(-37, 47, 14, 15), eaves(-66, 28, 20, 2.5), pot(0, -85, 3), ...[-1, 1].map((s) => pot(s * 6, -80, 1.2))) +
  layer('silver', block(0, -7, 7, 18)) +
  layer('base', block(0, 0, 32, 4), block(0, -3, 28, 4), ...range(4).map((i) => block(0, 8 - i * 2.4, 95 - i * 5, 2))) +
  layer('door', block(0, -7, 4, 14));

// High in the mountains: three roofs, white walls, and a court of water spouts.
const muktinath = () =>
  layer('silver', block(0, -5, 21, 20), block(0, -36, 13, 9), block(0, -53, 7.5, 8)) +
  layer('timber', ...struts(-22, 20, 28, 5), ...struts(-42, 12, 18, 3), ...[-13, 13].map((x) => block(x, -9, 2.6, 10)), block(0, -24, 22, 1.4)) +
  layer('roof', eaves(-27, 35, 10, 14), eaves(-46, 24, 9, 9), eaves(-61, 15, 13, 1.6)) +
  layer('gold', pot(0, -73, 2.4)) +
  layer('base', block(0, 0, 27, 5), box(-92, -13, 56, 15), box(36, -13, 56, 15), box(-94, -15, 60, 2.6), box(34, -15, 60, 2.6)) +
  layer('spout', ...range(9).flatMap((i) => [box(-88 + i * 6, -9, 0.9, 10), box(39 + i * 6, -9, 0.9, 10)])) +
  layer('door', block(0, -5, 4.4, 13));

// Lightning is drawn to the high staff: the note on this page tells the rest.
const bijli = () =>
  layer('rock', shape([[-150, 24], [-118, 2], [-84, -14], [-52, -25], [-20, -31], [34, -31], [64, -24], [96, -8], [140, 24]])) +
  layer('back', block(-10, -30, 26, 20)) +
  layer('roof', outline(-10, -47, [36, 0], [35, 3], [15, 15], [12, 15]), outline(-10, -61, [16, 0], [15, 2], [2, 13], [0, 13])) +
  layer('front', block(-10, -28, 31, 5), ...[-34, -26, 6, 14].map((x) => block(x, -30, 1.4, 18))) +
  layer('base', outline(40, -26, [1.6, 0], [0.8, 92], [0, 95])) +
  layer('door', block(-10, -33, 4, 12));

const gate = (x: number, foot: number, w: number, h: number, tiers: number) => {
  const each = h / (tiers + 1.6);
  const list = range(tiers).map((i): Point => [w * (0.86 - (i * 0.46) / tiers), each]);
  const top = foot - each * (tiers + 1);
  const crownWidth = w * 0.4;
  return {
    tower: storeys(x, foot - each, list) + outline(x, top, [crownWidth, 0], [crownWidth * 1.05, each * 0.25], [crownWidth * 0.8, each * 0.6]),
    foot: block(x, foot, w, each) + block(x, foot - each + 1, w * 1.05, 2),
    pots: [-0.6, -0.3, 0, 0.3, 0.6].map((s) => pot(x + s * crownWidth, top - each * 0.55, w * 0.045)).join(''),
    niches: list.map(([, high], i) => block(x, foot - each * (i + 1) - high * 0.12, w * 0.09, high * 0.5)).join(''),
  };
};

const pittsburgh = () => {
  const main = gate(-4, 0, 26, 76, 4);
  const inner = gate(58, -12, 15, 42, 3);
  return (
    layer('back', inner.tower, inner.foot) +
    layer('front', main.tower, box(20, -24, 70, 26), box(-90, -20, 62, 22)) +
    layer('base', main.foot, block(0, 8, 95, 8), box(18, -26, 74, 3), box(-92, -22, 64, 3)) +
    layer('pit', main.niches, ...range(5).map((i) => block(34 + i * 12, -4, 2, 12)), ...range(4).map((i) => block(-82 + i * 13, -4, 2, 10))) +
    layer('gold', main.pots, inner.pots) +
    layer('door', block(-4, 0, 5, 12))
  );
};

const hampi = () => {
  const main = gate(-22, 0, 34, 112, 9);
  const inner = gate(50, -2, 18, 46, 3);
  return (
    layer('back', inner.tower, inner.foot) +
    layer('front', main.tower, box(12, -18, 80, 22), box(-92, -14, 38, 18)) +
    layer('base', main.foot, box(10, -20, 84, 3), box(-94, -16, 40, 3), block(0, 8, 95, 6)) +
    layer('pit', main.niches, ...range(5).map((i) => block(24 + i * 14, 0, 2, 11))) +
    layer('gold', main.pots, inner.pots) +
    layer('door', block(-22, 0, 5.5, 10))
  );
};

const kashi = () => {
  const dome = (x: number, foot: number, w: number) => outline(x, foot, [w, 0], [w * 1.06, w * 0.3], [w * 0.92, w * 0.75], [w * 0.55, w * 1.1], [w * 0.12, w * 1.3]) + pot(x, foot - w * 1.25, w * 0.13);
  return (
    layer('gold', curved(34, -34, 18, 62), ...[-1, 1].flatMap((s) => [curved(34 + s * 15, -34, 7, 26), curved(34 + s * 8, -34, 8, 38)]), dome(-10, -36, 17), flag(34, -106, 12)) +
    layer('back', curved(-54, -30, 13, 42), ...[-1, 1].map((s) => curved(-54 + s * 10, -30, 5, 20))) +
    layer('front', block(34, 0, 24, 35), block(-10, 0, 22, 37), block(-54, 0, 18, 31)) +
    layer('base', block(0, 8, 90, 11), block(34, -33, 26, 3), block(-10, -35, 24, 3), block(-54, -29, 20, 3)) +
    layer('pit', ...[24, 44, -64, -44].map((x) => outline(x, -4, [3, 0], [3, 13], [0, 17]))) +
    layer('door', outline(-10, -4, [5, 0], [5, 15], [0, 21]))
  );
};

const somnath = () =>
  layer('back', curved(36, -34, 21, 70), ...[-1, 1].flatMap((s) => [curved(36 + s * 18, -34, 8, 30), curved(36 + s * 10, -34, 10, 46)]), flag(36, -112, 9)) +
  layer('front', block(36, 0, 28, 35), block(-18, 0, 28, 31), outline(-18, -31, [30, 0], [30, 3], [24, 4], [23, 9], [17, 10], [16, 15], [10, 16], [8, 21], [0, 23]), pot(-18, -53, 2), block(-60, 0, 15, 22), outline(-60, -22, [17, 0], [17, 3], [12, 4], [11, 8], [5, 9], [0, 14])) +
  layer('base', block(0, 8, 90, 11), block(36, -33, 30, 3), block(-18, -29, 30, 2.6)) +
  layer('pit', ...range(4).map((i) => block(-37 + i * 12.6, -4, 3, 18)), block(36, -8, 5, 16)) +
  layer('door', block(-60, -3, 4, 13));

const waterloo = () =>
  layer('back', outline(0, -32, [19, 0], [20, 6], [18, 14], [12, 21], [4, 26], [0, 29]), pot(0, -59, 2.4)) +
  layer('front', block(0, -6, 38, 20), block(0, -26, 22, 7), ...[-31, 31].map((x) => outline(x, -28, [6, 0], [6, 4], [4, 8], [0, 12]))) +
  layer('base', block(0, 10, 46, 16), block(0, -25, 41, 3), box(44, -8, 66, 4), ...range(4).map((i) => box(56 + i * 16, -6, 2.4, 12))) +
  layer('pit', ...[-28, -16, 16, 28].map((x) => outline(x, -6, [3.4, 0], [3.4, 9], [0, 14]))) +
  layer('door', outline(0, -6, [4.4, 0], [4.4, 10], [0, 16])) +
  layer('gold', flag(-56, 0, 46), flag(-64, 0, 36));

export interface Scene {
  draw: () => string;
  far?: () => string;
  land?: () => string;
  water?: boolean;
  lift?: number; // raises it a little on the hill
}

export const skylines = {
  kailasa: { draw: kailasa, land: ellora, lift: 8 },
  angkor: { draw: angkor, water: true },
  prambanan: { draw: prambanan },
  waterloo: { draw: waterloo, water: true },
  pittsburgh: { draw: pittsburgh },
  bijli: { draw: bijli, far: () => himalaya(range1) },
  somnath: { draw: somnath, water: true },
  hampi: { draw: hampi },
  nyatapola: { draw: nyatapola, far: () => himalaya(range1) },
  kashi: { draw: kashi },
  pashupati: { draw: pashupati, far: () => himalaya(range1), water: true },
  muktinath: { draw: muktinath, far: () => himalaya(range2) },
} satisfies Record<string, Scene>;

export type Skyline = keyof typeof skylines;
export const skylineIds = Object.keys(skylines) as [Skyline, ...Skyline[]];

// The pagoda in the home page landscape, and the mountain beyond it: the two
// summits of Machapuchare, "the fishtail".
export const pagoda = nyatapola;
export const fishtail = snows(
  [[-10, 214], [44, 168], [78, 186], [128, 138], [160, 158], [212, 86], [223, 101], [236, 91], [300, 178], [330, 172], [420, 206], [470, 192], [560, 200], [636, 132], [680, 162], [742, 104], [796, 152], [838, 128], [880, 160]],
  172, 300,
);

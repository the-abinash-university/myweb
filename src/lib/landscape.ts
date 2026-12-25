// Shapes shared by the home page landscape (Seasons.astro) and the horizon at
// the foot of the other pages (Horizon.astro).
export const r = (n: number) => Math.round(n * 10) / 10;

// A ridge from overlapping waves. "sharp" makes peaks instead of rounded hills.
export const ridge = (width: number, bottom: number, base: number, height: number, seed: number, sharp = false) => {
  let d = `M0 ${bottom}`;
  for (let x = 0; x <= width; x += 8) {
    const wave = (length: number, n: number) => {
      const s = Math.sin(x / length + seed * n);
      return sharp ? 1 - Math.abs(s) : (s + 1) / 2;
    };
    const y = base - height * (0.6 * wave(120, 1) + 0.27 * wave(47, 2.3) + 0.13 * wave(19, 3.1));
    d += `L${x} ${r(y)}`;
  }
  return `${d}V${bottom}Z`;
};

// A tower is [centre, ground, height].
export type Tower = readonly [number, number, number];

// The tower drawing is 550 units wide, with its middle at 276 and its feet at 543.
export const placeTower = ([x, ground, h]: Tower) =>
  `translate(${r(x - (276 * h) / 543)} ${r(ground - h)}) scale(${(h / 543).toFixed(4)})`;

// Where the wires meet it: the two peaks, then the foot of each insulator.
const hangers = [[199, 3], [349, 3], [148, 175], [274, 176], [406, 175]] as const;

// Every wire as [x1, y1, x2, y2, sag], starting beyond the left edge.
export const wiresAlong = (towers: readonly Tower[]) =>
  hangers.flatMap(([px, py]) => {
    const ends = towers.map(([x, ground, h]) => [x + ((px - 276) * h) / 543, ground - h + (py * h) / 543] as const);
    const near = [-60, ends[0][1] - towers[0][2] * 0.19 + (px - 276) * 0.12] as const;
    return [near, ...ends].slice(0, -1).map((a, i) => {
      const b = ends[i];
      return [a[0], a[1], b[0], b[1], Math.abs(b[0] - a[0]) * 0.11].map(r);
    });
  });

export const wirePath = ([x1, y1, x2, y2, sag]: number[]) =>
  `M${x1} ${y1}Q${r((x1 + x2) / 2)} ${r((y1 + y2) / 2 + sag)} ${x2} ${y2}`;

// The same stars on every build.
export const starsIn = (count: number, width: number, height: number) =>
  Array.from({ length: count }, (_, i) => {
    const at = (n: number) => Math.abs(Math.sin((i + 1) * n + 11) * 43758.5453) % 1;
    return [r(at(12.9898) * width), r(at(78.233) * height), r(0.6 + at(37.719) * 0.9)] as const;
  });

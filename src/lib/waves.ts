// The curves on the topic pages, worked out from textbook equations when the
// site is built. They are illustrations, not measurements.
// A topic picks one with "wave:" in its Markdown file.
export const waveIds = ['switching', 'fault', 'frequency', 'planning'] as const;
export type WaveId = (typeof waveIds)[number];

interface Wave {
  span: string; // how much time the picture shows
  curve: number[]; // evenly spaced values, left to right
  second?: number[]; // a quieter line to compare with
  rest: number; // where the thin reference line goes
  low: number;
  high: number;
}

const { PI, sin, cos, exp } = Math;
const w60 = 2 * PI * 60;
const sample = (count: number, from: number, to: number, f: (t: number) => number) =>
  Array.from({ length: count }, (_, i) => f(from + ((to - from) * i) / (count - 1)));

// Switching in a capacitor bank at the peak of the wave: the voltage is pulled
// to zero, then rings at 600 Hz around the 60 Hz wave until losses calm it.
const switching = (): Wave => ({
  span: '50 milliseconds',
  curve: sample(900, -0.0125, 0.0375, (t) => cos(w60 * t) - (t < 0 ? 0 : exp(-t / 0.005) * cos(2 * PI * 600 * t))),
  rest: 0, low: -1.9, high: 1.9,
});

// A fault close to a strong source (X/R = 15). The current starts offset, the
// offset decays, and the breaker ends it at the first zero after its contacts part.
const fault = (): Wave => {
  const decay = 15 / w60;
  let open = false, before = 0;
  return {
    span: '150 milliseconds',
    curve: sample(900, -0.04, 0.11, (t) => {
      if (t < 0) return 0.12 * sin(w60 * t);
      const now = exp(-t / decay) - cos(w60 * t);
      if (t > 0.055 && now * before <= 0) open = true;
      before = now;
      return open ? 0 : now;
    }),
    rest: 0, low: -1, high: 2,
  };
};

// Frequency after losing 3% of generation: inertia H = 5 s, governors with 5%
// droop and reheat turbines (30% fast, 8 s for the rest), load damping 1.
const frequency = (): Wave => {
  const step = 0.001, curve: number[] = [];
  let speed = 0, slow = 0;
  for (let i = -3000; i <= 32000; i++) {
    if (i % 50 === 0) curve.push(60 * (1 + speed));
    if (i < 0) continue;
    const order = -speed / 0.05;
    slow += ((order - slow) / 8) * step;
    speed += ((0.3 * order + 0.7 * slow - 0.03 - speed) / 10) * step;
  }
  return { span: '35 seconds', curve, rest: 60, low: Math.min(...curve), high: 60.03 };
};

// Peak demand growing 2.5% a year, and capacity that can only come in steps.
const planning = (): Wave => {
  const peak = (year: number) => 1.025 ** year;
  let capacity = 1.12;
  return {
    span: '20 years',
    curve: sample(900, 0, 20, (year) => peak(year) * (0.82 + 0.18 * cos(4 * PI * year))),
    second: sample(900, 0, 20, (year) => {
      if (peak(year + 0.6) > capacity * 0.98) capacity += 0.24;
      return capacity;
    }),
    rest: 0.55, low: 0.55, high: 1.85,
  };
};

export const waves: Record<WaveId, () => Wave> = { switching, fault, frequency, planning };

// In calendar order. Each season starts mid-month and lasts two months.
// public/theme.js repeats this calculation in the visitor's browser.
export const seasonIds = ['shishira', 'vasanta', 'grishma', 'varsha', 'sharad', 'hemanta'] as const;
export type SeasonId = (typeof seasonIds)[number];

export function seasonOn(date: Date): SeasonId {
  const month = date.getMonth() - (date.getDate() < 15 ? 1 : 0);
  return seasonIds[Math.floor(((month + 12) % 12) / 2)];
}

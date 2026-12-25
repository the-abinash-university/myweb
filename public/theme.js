// Loaded in <head> so a saved theme applies before the page is drawn.
(() => {
  const root = document.documentElement;
  const read = (store, key) => {
    try { return window[store].getItem(key); } catch { return null; }
  };
  const save = (store, key, value) => {
    try { window[store].setItem(key, value); } catch { /* storage blocked */ }
  };
  const saved = read('localStorage', 'theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

  // Today's season (same rule as src/lib/seasons.ts), unless the visitor chose
  // another one. Their choice lasts until they close the tab.
  const seasons = ['shishira', 'vasanta', 'grishma', 'varsha', 'sharad', 'hemanta'];
  const now = new Date();
  const month = (now.getMonth() - (now.getDate() < 15 ? 1 : 0) + 12) % 12;
  const chosen = read('sessionStorage', 'season');
  root.dataset.season = seasons.includes(chosen) ? chosen : seasons[Math.floor(month / 2)];

  document.addEventListener('DOMContentLoaded', () => {
    for (const choice of document.querySelectorAll('input[name="ritu"]')) {
      choice.checked = choice.value === root.dataset.season;
      choice.addEventListener('change', () => {
        root.dataset.season = choice.value;
        save('sessionStorage', 'season', choice.value);
      });
    }

    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      const current =
        root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      root.dataset.theme = current === 'dark' ? 'light' : 'dark';
      save('localStorage', 'theme', root.dataset.theme);
    });
  });
})();

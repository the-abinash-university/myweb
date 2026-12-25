// Deals the temples in src/content/temples/ out to the pages. Every tab and
// topic gets one of its own, and a page inside a tab never shows the tab's.
// The deck is shuffled by the date, so each day the site is published it changes.
import { getCollection } from 'astro:content';
import { entriesIn, sectionNames, sections, urlOf, visiblePages, visibleTopics } from './content';

const today = Math.floor(Date.now() / 86_400_000);

function shuffle<T>(list: readonly T[], seed: number): T[] {
  const deck = [...list];
  let state = seed;
  for (let i = deck.length - 1; i > 0; i--) {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export async function templeFor(pathname: string) {
  const temples = await getCollection('temples');
  const tabs = [
    ...sectionNames.map((name) => sections[name].path as string),
    ...(await visiblePages()).map(({ id }) => `/${id}/`),
    ...(await visibleTopics()).map(({ id }) => `/topics/${id}/`),
    '/404/',
  ];

  // A temple that asks for a page stays there and nowhere else. The rest are dealt out.
  const dealt = new Map<string, (typeof temples)[number]>();
  for (const temple of temples) {
    const { page } = temple.data;
    if (!page) continue;
    if (dealt.has(page)) throw new Error(`temples/${temple.id}.md: another temple already has the page ${page}`);
    dealt.set(page, temple);
  }
  const free = shuffle(temples.filter(({ data }) => !data.page), today);
  const deck = free.length > 0 ? free : temples;
  tabs.filter((tab) => !dealt.has(tab)).forEach((tab, i) => dealt.set(tab, deck[i % deck.length]));

  for (const [s, name] of sectionNames.entries()) {
    const own = dealt.get(sections[name].path);
    const others = shuffle(deck.filter((temple) => temple !== own), today + s + 1);
    (await entriesIn(name)).forEach((entry, i) => {
      if (!dealt.has(urlOf(entry))) dealt.set(urlOf(entry), others[i % others.length]);
    });
  }

  const path = pathname.replace(/(\.html)?\/?$/, '/');
  return dealt.get(path) ?? dealt.get('/404/') ?? temples[0];
}

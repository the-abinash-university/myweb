import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

// temple: the drawing behind the section's pages, from src/lib/temples.ts.
export const sections = {
  projects: {
    label: 'Projects',
    path: '/side-projects/',
    itemPath: '/side-projects/',
    description:
      'Power systems and software side projects by Abinash Chaudhary, exploring utility engineering, grid analysis, and open-source tools.',
    lede: 'Projects that interest me.',
    temple: 'tank',
  },
  tools: {
    label: 'Tools',
    path: '/tools/',
    itemPath: '/tools/',
    description:
      'Power systems software tools by Abinash Chaudhary: a friendlier plotting app, an ergonomic reading and writing tool, protection and control tools for relay settings, and electromagnetic transient studies.',
    lede: 'Software I am building for power systems work.',
    temple: 'wheel',
  },
  writing: {
    label: 'Writing',
    path: '/blog/',
    itemPath: '/posts/',
    description:
      'Power systems engineering articles and tutorials on EMT studies, electrical utilities, grid planning, and open-source tools by Abinash Chaudhary.',
    lede: 'My thoughts, and tutorials on what I know well.',
    temple: 'pillar',
  },
  publications: {
    label: 'Publications',
    path: '/publications/',
    itemPath: '/publications/',
    description:
      'Power systems engineering publications and presentations by Abinash Chaudhary, including utility planning, studies, data centers, and inverter-based resource studies.',
    lede: 'Papers and presentations.',
    temple: 'tower',
  },
  sanskrit: {
    label: 'Sanskrit',
    nativeLabel: 'संस्कृतम्',
    path: '/sanskrit/',
    itemPath: '/sanskrit/',
    description:
      'A small, selected collection of Sanskrit verses for beginners, with the original, how to read it, and the meaning of each word.',
    lede: "A small, selected collection. I'm still learning.",
    aiNote: 'I used AI to help find these verses and write their meanings. The sources are on each page, so please check them too.',
    temple: 'plan',
  },
} as const;

export type Section = keyof typeof sections;
export const sectionNames = Object.keys(sections) as Section[];

// Drafts show up in `npm run dev` but are never part of a build.
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

export async function entriesIn(section: Section): Promise<CollectionEntry<Section>[]> {
  const entries = await getCollection(section, visible);
  return entries.sort(
    (a, b) =>
      (b.data.pubDate?.valueOf() ?? 0) - (a.data.pubDate?.valueOf() ?? 0) ||
      a.data.title.localeCompare(b.data.title),
  );
}

export async function visibleTopics() {
  const topics = await getCollection('topics', visible);
  return topics.sort((a, b) => a.data.order - b.data.order);
}

export async function entriesOn(topic: string) {
  const known = (await getCollection('topics')).map(({ id }) => id);
  const entries = (await Promise.all(sectionNames.map(entriesIn))).flat();
  for (const { id, data } of entries) {
    const unknown = data.topics.find((name) => !known.includes(name));
    if (unknown) throw new Error(`${id}.md: no topic "${unknown}". Use one of: ${known.join(', ')}.`);
  }
  return entries.filter(({ data }) => data.topics.includes(topic));
}

export const visiblePages = () => getCollection('pages', visible);

export const urlOf = (entry: CollectionEntry<Section>) =>
  `${sections[entry.collection].itemPath}${entry.id}/`;

export async function getHome() {
  const home = await getEntry('home', 'home');
  if (!home) throw new Error('src/content/home.md is missing.');
  return home;
}

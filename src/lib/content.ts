import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export const sections = {
  projects: {
    label: 'Projects',
    path: '/side-projects/',
    itemPath: '/side-projects/',
    description:
      'Power systems and software side projects by Abinash Chaudhary, exploring utility engineering, grid analysis, and open-source tools.',
    lede: 'Here, I share the details about projects that interest me.',
  },
  writing: {
    label: 'Writing',
    path: '/blog/',
    itemPath: '/posts/',
    description:
      'Power systems engineering articles and tutorials on EMT studies, electrical utilities, grid planning, and open-source tools by Abinash Chaudhary.',
    lede: 'A lot of me and my thoughts, and tutorials on stuff that I feel I know well.',
  },
  publications: {
    label: 'Publications',
    path: '/publications/',
    itemPath: '/publications/',
    description:
      'Power systems engineering publications and presentations by Abinash Chaudhary, including utility planning, studies, data centers, and inverter-based resource studies.',
    lede: 'Research publications and presentations.',
  },
  sanskrit: {
    label: 'Sanskrit',
    nativeLabel: 'संस्कृतम्',
    path: '/sanskrit/',
    itemPath: '/sanskrit/',
    description:
      'Sanskrit literature for beginners, one verse at a time: the original, how to read it, word-by-word meaning, and the story behind it.',
    lede: "I don't know Sanskrit. I'm discovering its literature one verse at a time, and you're welcome to come along.",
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

export const visiblePages = () => getCollection('pages', visible);

export const urlOf = (entry: CollectionEntry<Section>) =>
  `${sections[entry.collection].itemPath}${entry.id}/`;

export async function getHome() {
  const home = await getEntry('home', 'home');
  if (!home) throw new Error('src/content/home.md is missing.');
  return home;
}

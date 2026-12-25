import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { seasonIds } from './lib/seasons';
import { skylineIds } from './lib/skylines';
import { waveIds } from './lib/waves';

// Files starting with "_" (such as _template.md) are ignored.
const markdownIn = (folder: string) =>
  glob({ base: `./src/content/${folder}`, pattern: ['*.md', '!_*.md'] });

// strictObject makes the build fail on a misspelled field, so "drafts: true"
// can't publish something by accident.
const entry = z.strictObject({
  title: z.string().min(1),
  description: z.string().min(1),
  pubDate: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  // File names from src/content/topics/, such as grid-planning.
  topics: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

const verse = z.strictObject({
  lines: z.array(z.string()),
  meaning: z.string(),
  source: z.string(),
});

export const collections = {
  writing: defineCollection({
    loader: markdownIn('writing'),
    schema: entry.extend({ pubDate: z.coerce.date() }),
  }),
  projects: defineCollection({ loader: markdownIn('projects'), schema: entry }),
  tools: defineCollection({
    loader: markdownIn('tools'),
    schema: entry.extend({
      order: z.number().default(99), // position on the Tools page
      status: z.string().default('In progress'),
      url: z.url().optional(), // live app or website
      repo: z.url().optional(), // source code
    }),
  }),
  publications: defineCollection({
    loader: markdownIn('publications'),
    schema: entry.extend({ publicationUrl: z.url().optional() }),
  }),
  sanskrit: defineCollection({
    loader: markdownIn('sanskrit'),
    schema: entry.extend({
      verse: verse.extend({ roman: z.array(z.string()) }),
      words: z
        .array(z.strictObject({ word: z.string(), roman: z.string(), meaning: z.string() }))
        .default([]),
    }),
  }),
  topics: defineCollection({
    loader: markdownIn('topics'),
    schema: z.strictObject({
      title: z.string(),
      time: z.string(),
      order: z.number(),
      description: z.string(),
      wave: z.enum(waveIds).optional(),
      waveCaption: z.string().optional(),
      draft: z.boolean().default(false),
    }),
  }),
  // Temples on the horizon (src/lib/horizons.ts) and in the Temples section
  // under Sanskrit (src/components/Temples.astro).
  temples: defineCollection({
    loader: markdownIn('temples'),
    schema: ({ image }) =>
      z.strictObject({
        name: z.string(),
        place: z.string(),
        order: z.number().default(99), // position in the Temples section
        drawing: z.enum(skylineIds),
        page: z.string().regex(/^\/.*\/$/, 'Write it like /about/').optional(), // always this page
        image: image(),
        imageAlt: z.string(),
        credit: z.string(), // photographer
        license: z.string(),
        licenseUrl: z.url(),
        photoSource: z.url(), // the photograph's own page on Wikimedia Commons
        note: z.string(), // the brief description
        sources: z.array(z.url()).min(1),
      }),
  }),
  home: defineCollection({
    loader: glob({ base: './src/content', pattern: 'home.md' }),
    schema: z.strictObject({
      heading: z.string(),
      title: z.string(),
      name: z.string(),
      description: z.string(),
      email: z.union([z.email(), z.literal('')]).default(''),
      links: z.array(z.strictObject({ label: z.string(), url: z.url() })),
      verse: verse.optional(),
      seasons: z
        .strictObject({
          source: z.string(),
          list: z.array(
            z.strictObject({
              id: z.enum(seasonIds),
              sanskrit: z.string(),
              name: z.string(),
              line: z.string(),
              note: z.string().optional(),
              plant: z.string(),
            }),
          ),
        }),
      knowsAbout: z.array(z.string()).default([]),
    }),
  }),
  // about.md, reading.md and any other page placed directly in src/content/.
  pages: defineCollection({
    loader: glob({ base: './src/content', pattern: ['*.md', '!home.md', '!_*.md'] }),
    schema: ({ image }) =>
      z.strictObject({
        title: z.string(),
        description: z.string(),
        photo: image().optional(),
        photoAlt: z.string().default(''),
        draft: z.boolean().default(false),
      }),
  }),
};

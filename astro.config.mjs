// @ts-check
import { readFileSync } from 'node:fs';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import remarkHighlight from './src/markdown/remark-highlight.mjs';

// The sitemap is written after the pages, so it can skip any marked noindex.
const isIndexed = (/** @type {string} */ page) => {
  const file = new URL(`./dist${new URL(page).pathname}index.html`, import.meta.url);
  return !readFileSync(file, 'utf8').includes('<meta name="robots" content="noindex"');
};

export default defineConfig({
  site: 'https://abinashchaudhary.com',
  integrations: [sitemap({ filter: isIndexed })],
  markdown: {
    processor: unified({ remarkPlugins: [remarkHighlight] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: 'light-dark()',
    },
  },
  // Keep CSS and JS in files: the security policy in public/_headers blocks inline code.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});

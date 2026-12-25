import type { APIRoute } from 'astro';
import { entriesIn, getHome, urlOf } from '../lib/content';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const { name, description } = (await getHome()).data;
  const items = (await entriesIn('writing')).map((post) => {
    const url = new URL(urlOf(post), site).href;
    return `<item>
<title>${escape(post.data.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<description>${escape(post.data.description)}</description>
<pubDate>${post.data.pubDate?.toUTCString()}</pubDate>
</item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${escape(name)}</title>
<link>${site}</link>
<description>${escape(description)}</description>
${items.join('\n')}
</channel></rss>
`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};

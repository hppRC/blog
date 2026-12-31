import { excerpt, posts } from '../posts';

const site = 'https://blog.hpprc.dev';
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

export const GET = () =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>hpp blog RSS feed</title><description>Personal blog</description><link>${site}</link><language>ja</language>
<atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml"/>
${posts
  .map(
    (p) => `<item><title>${escape(p.data.title)}</title><description>${escape(excerpt(p))}</description>
<link>${site}/posts/${p.id}</link><guid isPermaLink="false">${site}/posts/${p.id}</guid><pubDate>${p.data.date.toUTCString()}</pubDate></item>`,
  )
  .join('\n')}
</channel></rss>
`);

import { posts, tags } from '../posts';

const paths = ['', 'posts', 'tags', ...posts.map((p) => `posts/${p.id}`), ...tags.map((t) => `tags/${t}`)];

export const GET = () =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>https://blog.hpprc.dev/${path}</loc></url>`).join('\n')}
</urlset>
`);

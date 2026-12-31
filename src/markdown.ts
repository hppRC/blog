import { defineHastPlugin, defineMdastPlugin } from 'satteri';
import heights from './data/tweet-heights.json' with { type: 'json' };

const tweetPattern = /<blockquote class="twitter-tweet[^>]*>([\s\S]*?)<\/blockquote>(\s*<script[^>]*><\/script>)?/g;

/** Turn X's embed code into a text card, overlaid by a lazy iframe when its height is known in advance. */
export const tweets = defineMdastPlugin({
  name: 'tweets',
  html(node) {
    if (!node.value.includes('twitter-tweet')) return;
    const value = node.value.replace(tweetPattern, (_, body: string) => {
      const id = [...body.matchAll(/status\/(\d+)/g)].at(-1)![1];
      const h = (heights as Record<string, number[]>)[id];
      const iframe = `<iframe src="https://platform.twitter.com/embed/Tweet.html?dnt=true&amp;lang=ja&amp;id=${id}" title="X post" loading="lazy"></iframe>`;
      const style = h?.map((px, i) => `--h${i}:${px}px`).join(';');
      return `<div class="tweet"${h ? ` style="${style}"` : ''}><blockquote>${body}</blockquote>${h ? iframe : ''}</div>`;
    });
    return { type: 'html', value };
  },
});

/** GFM also strikes through single tildes, which breaks ranges such as 7/10~7/15. */
export const literalTildes = defineMdastPlugin({
  name: 'literal-tildes',
  options: { position: true },
  delete(node, ctx) {
    if (ctx.source.startsWith('~~', node.position!.start.offset)) return;
    const tilde = { type: 'text' as const, value: '~' };
    ctx.replaceNode(node, [tilde, ...node.children, tilde]);
  },
});

/** Rendered width of the article column, so that browsers do not fetch oversized images. */
export const imageSizes = '(min-width: 1280px) 700px, (min-width: 1024px) 64vw, 100vw';

/** Paragraphs holding only images become captioned figures. */
export const figures = defineHastPlugin({
  name: 'figures',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const images = node.children.filter((c) => c.type === 'element').filter((c) => c.tagName === 'img');
      const text = ctx.textContent(node).trim();
      if (!images.length || text || node.children.some((c) => c.type === 'element' && c.tagName !== 'img')) return;
      ctx.replaceNode(
        node,
        images.map((img) => ({
          type: 'element',
          tagName: 'figure',
          properties: {},
          children: [
            { ...img, properties: { ...img.properties, sizes: imageSizes } },
            { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: String(img.properties.alt) }] },
          ],
        })),
      );
    },
  },
});

export const externalLinks = defineHastPlugin({
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const { href } = node.properties;
      if (typeof href !== 'string' || !/^https?:/.test(href) || href.startsWith('https://blog.hpprc.dev')) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener');
    },
  },
});

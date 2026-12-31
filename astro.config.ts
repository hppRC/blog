import { createHash } from 'node:crypto';
import { cp, glob, readFile, writeFile } from 'node:fs/promises';
import { satteri } from '@astrojs/markdown-satteri';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { externalLinks, figures, literalTildes, tweets } from './src/markdown.ts';

const postbuild: AstroIntegration = {
  name: 'postbuild',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const pages: string[] = [];
      const hash = createHash('sha256');
      for await (const file of glob('**/*.html', { cwd: dir })) pages.push(file);
      for (const file of pages.sort()) {
        hash.update(await readFile(new URL(file, dir)));
        // Serve both /posts/foo and the older /posts/foo/ without a redirect.
        if (!/^(index|404)\.html$/.test(file)) await cp(new URL(file, dir), new URL(file.replace(/\.html$/, '/index.html'), dir));
      }
      const urls = pages.filter((f) => f !== '404.html').map((f) => `/${f.replace(/(index)?\.html$/, '')}`);
      const sw = new URL('sw.js', dir);
      const source = await readFile(sw, 'utf8');
      await writeFile(sw, source.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace("'__PAGES__'", JSON.stringify(urls)));
    },
  },
};

export default defineConfig({
  site: 'https://blog.hpprc.dev',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  image: { layout: 'constrained', responsiveStyles: true },
  markdown: {
    shikiConfig: { theme: 'one-dark-pro' },
    processor: satteri({
      features: { smartPunctuation: false },
      mdastPlugins: [tweets, literalTildes],
      hastPlugins: [figures, externalLinks],
    }),
  },
  integrations: [postbuild],
});

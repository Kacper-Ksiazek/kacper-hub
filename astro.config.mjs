// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { mermaidBlocks } from './src/lib/markdown/mermaid.ts';
import { tableScroll } from './src/lib/markdown/table-scroll.ts';
import { wikiLinks } from './src/lib/markdown/wiki-links.ts';
import { SITE } from './src/lib/site.ts';

const contentDir = fileURLToPath(new URL('./content', import.meta.url));

export default defineConfig({
  site: SITE.toString(),
  trailingSlash: 'always',
  integrations: [mdx(), react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
    processor: satteri({
      mdastPlugins: [wikiLinks({ contentDir, strict: true }), mermaidBlocks(), tableScroll()],
    }),
  },
});

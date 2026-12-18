// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypePostSections from './src/plugins/rehype-post-sections.mjs';
import remarkShowcase from './src/plugins/remark-showcase.mjs';

// GitHub Pages address. For a user site (aLderzz.github.io) the base is '/'.
// For a project site (e.g. a repo called blog) set BASE to '/blog'.
const SITE = 'https://alderzz.github.io';
const BASE = '/blog';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  markdown: {
    processor: unified({
      remarkPlugins: [[remarkShowcase, { base: BASE }]],
      rehypePlugins: [rehypePostSections],
    }),
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
});

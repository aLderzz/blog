// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypePostSections from './src/plugins/rehype-post-sections.mjs';

// GitHub Pages address. For a user site (aLderzz.github.io) the base is '/'.
// For a project site (e.g. a repo called per-my-last-prompt) set BASE to '/per-my-last-prompt'.
const SITE = 'https://alderzz.github.io';
const BASE = '/per-my-last-prompt';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  markdown: {
    processor: unified({ rehypePlugins: [rehypePostSections] }),
    shikiConfig: { theme: 'github-dark-dimmed' },
  },
});

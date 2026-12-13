import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Migrated Hugo posts start at h1. Reserve that level for the article title.
function articleHeadings() {
  return (tree) => {
    const headings = tree.children.filter((node) => node.type === 'heading');
    if (headings.some((node) => node.depth === 1)) {
      for (const node of headings) node.depth = Math.min(6, node.depth + 1);
    }
  };
}

export default defineConfig({
  site: 'https://josecarlos.me',
  markdown: {
    remarkPlugins: [remarkMath, articleHeadings],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
  integrations: [sitemap()],
});

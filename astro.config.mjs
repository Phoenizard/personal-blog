// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const hiddenLegacyUrls = new Set([
  'https://www.phzd39jk.online/2022/08/23/hello-world/',
  'https://www.phzd39jk.online/2022/08/23/更新日志/',
  'https://www.phzd39jk.online/2022/08/25/pictureTest/',
  'https://www.phzd39jk.online/2026/01/25/Test-Page/',
]);

// https://astro.build/config
export default defineConfig({
  site: 'https://www.phzd39jk.online',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !hiddenLegacyUrls.has(decodeURI(page)),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});

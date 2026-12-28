// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { tomorrow } from './src/lib/code-theme.mjs';
import { mathDelimiters } from './src/lib/math-delimiters.mjs';

const excludedSitemapUrls = new Set([
  'https://www.phzd39jk.online/2022/08/23/hello-world/',
  'https://www.phzd39jk.online/2022/08/23/更新日志/',
  'https://www.phzd39jk.online/2022/08/25/pictureTest/',
  'https://www.phzd39jk.online/2026/01/25/Test-Page/',
  'https://www.phzd39jk.online/archives/2023/page/2/',
  'https://www.phzd39jk.online/archives/page/2/',
  'https://www.phzd39jk.online/archives/page/3/',
  'https://www.phzd39jk.online/archives/page/4/',
  'https://www.phzd39jk.online/categories/学习笔记/page/2/',
  'https://www.phzd39jk.online/categories/学习笔记/page/3/',
  'https://www.phzd39jk.online/categories/测试文件/',
  'https://www.phzd39jk.online/contact/',
]);

// https://astro.build/config
export default defineConfig({
  site: 'https://www.phzd39jk.online',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !excludedSitemapUrls.has(decodeURI(page)),
    }),
  ],
  markdown: {
    processor: satteri({ features: { math: true }, mdastPlugins: [mathDelimiters] }),
    shikiConfig: {
      theme: tomorrow,
    },
  },
});

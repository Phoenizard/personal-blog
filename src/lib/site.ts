import type { CollectionEntry } from 'astro:content';

export const SITE = {
  title: '凤凰院魔法使のBlog',
  description: 'And in that light, I find deliverance',
  author: 'Phoenizard',
  url: 'https://www.phzd39jk.online',
  locale: 'zh-CN',
} as const;

export type Post = CollectionEntry<'posts'>;

export function publishedTime(value: string) {
  return new Date(`${value.replace(' ', 'T')}+08:00`).getTime();
}

export function sortPosts(posts: Post[]) {
  return [...posts].sort((a, b) => publishedTime(b.data.publishedAt) - publishedTime(a.data.publishedAt));
}

export function visiblePosts(posts: Post[]) {
  return sortPosts(posts.filter((post) => !post.data.hidden));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(`${value.replace(' ', 'T')}+08:00`));
}

export function termHref(kind: 'categories' | 'tags', term: string) {
  return `/${kind}/${encodeURIComponent(term)}/`;
}

export function readingMinutes(body = '') {
  const cjk = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const words = (body.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return Math.max(1, Math.ceil(cjk / 450 + words / 220));
}

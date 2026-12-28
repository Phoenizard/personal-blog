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

/** Dates are stored as Asia/Shanghai wall-clock time, so the date part is already correct. */
export function formatDate(value: string) {
  return value.slice(0, 10);
}

export function termHref(kind: 'categories' | 'tags', term: string) {
  return `/${kind}/${encodeURIComponent(term)}/`;
}

/** Number of visible, non-whitespace characters in the rendered article. */
export function symbolCount(post: Post) {
  const html = post.rendered?.html ?? post.body ?? '';
  return html.replace(/<[^>]*>/g, '').replace(/&(?:#\w+|\w+);/g, '_').replace(/\s+/g, '').length;
}

export function formatSymbols(count: number) {
  if (count < 1000) return String(count);
  const thousands = count / 1000;
  return `${thousands < 10 ? Number(thousands.toFixed(1)) : Math.round(thousands)}k`;
}

/** Same rate as the original blog: 4 characters per word, 275 words per minute. */
export function readingMinutes(count: number) {
  return Math.max(1, Math.round(count / (4 * 275)));
}

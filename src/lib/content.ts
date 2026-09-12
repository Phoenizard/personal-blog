import { getCollection } from 'astro:content';
import { visiblePosts } from './site';

export async function getVisiblePosts() {
  return visiblePosts(await getCollection('posts'));
}

export async function getTerms(kind: 'categories' | 'tags') {
  const posts = await getVisiblePosts();
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const term of post.data[kind]) counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

import type { APIRoute } from 'astro';
import { getVisiblePosts } from '../lib/content';

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plainText = (html: string) => html
  .replace(/<[^>]*>/g, ' ')
  .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (match, hex, decimal, name) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : decimal ? String.fromCodePoint(Number(decimal)) : entities[name] ?? match)
  .replace(/\s+/g, ' ')
  .trim();

export const GET: APIRoute = async () => Response.json((await getVisiblePosts()).map((post) => ({
  title: post.data.title,
  url: post.data.legacyPath,
  content: `${post.data.description.replace(/\s+/g, ' ')} ${plainText(post.rendered?.html ?? '')}`,
})));

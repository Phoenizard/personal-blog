import type { MarkdownHeading } from 'astro';

export interface TocNode { depth: number; slug: string; text: string; number: string; children: TocNode[]; }

/** Nest a flat heading list and number it the way NexT does (1. / 1.1. / 1.1.1.). */
export function buildToc(headings: MarkdownHeading[]) {
  const roots: TocNode[] = [];
  const stack: TocNode[] = [];
  for (const { depth, slug, text } of headings) {
    while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
    const parent = stack[stack.length - 1];
    const siblings = parent?.children ?? roots;
    const node = { depth, slug, text, number: `${parent?.number ?? ''}${siblings.length + 1}.`, children: [] };
    siblings.push(node);
    stack.push(node);
  }
  return roots;
}

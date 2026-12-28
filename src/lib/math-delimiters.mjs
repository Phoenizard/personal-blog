/**
 * Formulas are typeset in the browser by MathJax. Parsing them as math keeps Markdown
 * from eating `_`, `*` and `\\` inside; this plugin then writes them back as plain
 * text with their original delimiters for MathJax to find.
 * @type {NonNullable<Parameters<typeof import('@astrojs/markdown-satteri').satteri>[0]>['mdastPlugins'][number]}
 */
export const mathDelimiters = {
  name: 'math-delimiters',
  options: { position: true },
  math(node, ctx) {
    ctx.replaceNode(node, { type: 'paragraph', children: [{ type: 'text', value: `$$\n${node.value}\n$$` }] });
  },
  inlineMath(node, ctx) {
    const start = node.position?.start.offset ?? 0;
    const delimiter = ctx.source.startsWith('$$', start) ? '$$' : '$';
    ctx.replaceNode(node, { type: 'text', value: `${delimiter}${node.value}${delimiter}` });
  },
};

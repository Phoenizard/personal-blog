// "Tomorrow", the highlight theme used by the original NexT blog.
/** @param {string} foreground @param {string[]} scope */
const rule = (foreground, scope) => ({ scope, settings: { foreground } });

/** @type {import('shiki').ThemeRegistrationRaw} */
export const tomorrow = {
  name: 'tomorrow',
  type: 'light',
  colors: { 'editor.background': '#f7f7f7', 'editor.foreground': '#4d4d4c' },
  settings: [
    rule('#8e908c', ['comment', 'punctuation.definition.comment']),
    rule('#718c00', ['string', 'markup.inserted']),
    rule('#f5871f', ['constant', 'support.function.builtin', 'support.type', 'variable.parameter', 'keyword.other.unit']),
    rule('#c82829', ['entity.name.tag', 'entity.other.attribute-name', 'support.type.property-name', 'markup.deleted']),
    rule('#4271ae', ['entity.name.function', 'meta.function-call.generic', 'support.function']),
    rule('#3e999f', ['entity.name.type', 'entity.name.class']),
    rule('#8959a8', ['keyword.control', 'keyword.other', 'keyword.operator.new', 'keyword.operator.logical.python', 'storage']),
  ],
};

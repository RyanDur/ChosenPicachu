import {typeWrappers} from '../syntax/index.mjs';

/**
 * @param {any} node
 * @param {string} name
 * @returns {any}
 */
const named = (node, name) =>
  node.attributes.find(attribute => attribute.type === 'JSXAttribute' && attribute.name.name === name);

/**
 * @param {string} word
 * @param {any} value
 * @returns {boolean}
 */
const says = (word, value) => {
  const written = typeWrappers.removed(value?.type === 'JSXExpressionContainer' ? value.expression : value);
  if (written?.type === 'Literal') return written.value === word;
  return written?.type === 'TemplateLiteral' && written.expressions.length === 0 &&
    written.quasis[0].value.cooked === word;
};

export const writtenAttributes = {named, says};

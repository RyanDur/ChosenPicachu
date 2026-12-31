import {maybe} from '@ryandur/sand';

const holds = ({type, value}) => type === 'Literal' && typeof value === 'string';

/**
 * @param {any} node
 * @returns {import('@ryandur/sand').Maybe<string>} the text it is, in quotes or in a template with nothing put in
 */
const writtenIn = node => {
  if (holds(node)) return maybe(node.value);
  return node.type === 'TemplateLiteral' && node.expressions.length === 0 ? maybe(node.quasis[0].value.cooked) : maybe();
};

/** @param {string} text */
const words = text => text.split(/\s+/).filter(Boolean);

export const texts = {holds, writtenIn, words};

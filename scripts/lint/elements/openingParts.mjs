import {maybe} from '@ryandur/sand';
import {children} from '../syntax/index.mjs';

/**
 * @param {any} node
 * @param {string} name
 * @returns {boolean} whether the first thing it draws is that element
 */
const isFirst = (node, name) => maybe(children.seenIn(node)[0])
  .map(first => first.type === 'JSXElement' && first.openingElement.name.name === name)
  .orElse(false);

export const openingParts = {isFirst};

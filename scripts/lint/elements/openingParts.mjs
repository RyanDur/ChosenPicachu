import {is} from '@ryandur/sand';

/** @type {(node: any) => any} */
const firstOf = ({children}) => children.find(({type, value}) => type !== 'JSXText' || value.trim() !== '');

/**
 * @param {any} node
 * @param {string} name
 * @returns {boolean} whether the first thing in it, past any space, is that element
 */
const isFirst = (node, name) => {
  const first = firstOf(node);
  return is(first) && first.type === 'JSXElement' && first.openingElement.name.name === name;
};

export const openingParts = {isFirst};

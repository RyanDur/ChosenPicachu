import {is, not} from '@ryandur/sand';

/**
 * @param {any} node
 * @returns {any}
 */
const rootOf = node => node.type === 'MemberExpression' ? rootOf(node.object) : node;

/**
 * @param {any} call
 * @returns {boolean}
 */
const isPlaywrights = call => {
  const root = rootOf(call.callee);
  return root.type === 'Identifier' && root.name === 'test';
};

/**
 * @param {any} node
 * @returns {string}
 */
const spelled = node => {
  if (not(is(node))) return '';
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'Literal') return String(node.value);
  if (node.type === 'MemberExpression') return `${spelled(node.object)}.${spelled(node.property)}`;
  return '';
};

export const testCalls = {rootOf, isPlaywrights, spelled};

import {joins} from './joins.mjs';
import {typeWrappers} from './typeWrappers.mjs';

const partsByType = {
  LogicalExpression: ({operator, left, right}) => operator === '&&' ? [right] : [left, right],
  ConditionalExpression: ({consequent, alternate}) => [consequent, alternate],
  CallExpression: node => joins.ofClasses(node.callee) ? node.arguments : [],
  ArrayExpression: ({elements}) => elements,
  ObjectExpression: ({properties}) => properties.filter(({type}) => type === 'Property').map(({value}) => value),
  ArrowFunctionExpression: ({body}) => [body]
};

/**
 * @param {any} node
 * @returns {readonly any[]} the values inside it that class-defined reads for classes
 */
const partsRead = node => {
  if (typeWrappers.wraps(node)) return [node.expression];
  return partsByType[node.type]?.(node) ?? [];
};

/**
 * @param {any} variable
 * @returns {boolean}
 */
const isNamed = ({id}) => (id.name ?? '').endsWith('Look');

/**
 * @param {any} node
 * @returns {boolean} whether class-defined reads it in a constant named for a look, however deep
 */
const reads = node => {
  const {parent} = node;
  if (parent.type === 'VariableDeclarator') return isNamed(parent);
  const holder = parent.type === 'Property' ? parent.parent : parent;
  return partsRead(holder).includes(node) && reads(holder);
};

export const looks = {partsRead, isNamed, reads};

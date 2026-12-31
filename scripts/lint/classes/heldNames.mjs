import {empty} from '@ryandur/sand';
import {joins} from './joins.mjs';
import {texts} from './texts.mjs';
import {typeWrappers} from './typeWrappers.mjs';
import {variables} from './variables.mjs';

const longer = (one, other) => texts.words(one).length < texts.words(other).length ? other : one;

const listed = (parts, held) => parts.map(held).join(' ');

const inFunction = ({params, body}, held) => empty(params) ? held(body) : '';

const inJoinedArray = ({callee: {object: pieces}, arguments: given}, held) => {
  if (pieces.type === 'ArrayExpression') return pieces.elements.map(held).join(joins.separatorIn(given));
  return joins.keepsApart(given) ? held(pieces) : '';
};

const readers = {
  Literal: node => texts.holds(node) ? node.value : '',
  TemplateLiteral: ({quasis, expressions}, held) =>
    quasis.map(({value: {cooked}}, place) => cooked + held(expressions[place])).join(''),
  BinaryExpression: ({operator, left, right}, held) => operator === '+' ? held(left) + held(right) : '',
  ArrayExpression: ({elements}, held) => listed(elements, held),
  SpreadElement: ({argument}, held) => held(argument),
  CallExpression: (node, held) => {
    if (joins.ofArray(node.callee)) return inJoinedArray(node, held);
    return joins.ofClasses(node.callee) ? listed(node.arguments, held) : '';
  },
  LogicalExpression: ({operator, left, right}, held) => operator === '&&' ? held(right) : longer(held(left), held(right)),
  ConditionalExpression: ({consequent, alternate}, held) => longer(held(consequent), held(alternate)),
  ArrowFunctionExpression: inFunction,
  FunctionExpression: inFunction,
  FunctionDeclaration: inFunction,
  BlockStatement: ({body}, held) => body.length === 1 ? held(body[0]) : '',
  ReturnStatement: ({argument}, held) => held(argument),
  Identifier: ({name}, held, scope) =>
    variables.definitionsOf(name, scope).slice(0, 1).filter(variables.isOneName).map(({node}) => held(node.init)).join('')
};

/**
 * @param {any} node
 * @param {any} scope
 * @param {readonly any[]} followed the values already read on the way here
 * @returns {string} the class names it can give an element at once, the longer list where it picks one of two
 */
const textIn = (node, scope, followed = []) => {
  const value = typeWrappers.removed(node);
  if (followed.includes(value)) return '';
  const held = part => empty(part) ? '' : textIn(part, scope, [...followed, value]);
  return readers[value.type]?.(value, held, scope) ?? '';
};

const areSeveral = (node, scope) => texts.words(textIn(node, scope)).length > 1;

export const heldNames = {areSeveral};

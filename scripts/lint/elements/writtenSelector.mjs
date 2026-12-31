import {texts} from '../syntax/index.mjs';
import {memberReads} from './memberReads.mjs';

const standInName = 'x';

const orStandIn = node => writtenSelector(node) || standInName;

const readers = {
  Literal: node => texts.holds(node) ? node.value : '',
  TemplateLiteral: ({quasis, expressions}) => quasis.map(({value: {cooked}}, at) =>
    at === 0 ? cooked : `${orStandIn(expressions[at - 1])}${cooked}`).join(''),
  ConditionalExpression: ({consequent, alternate}) => `${writtenSelector(consequent)} ${writtenSelector(alternate)}`,
  LogicalExpression: ({left, right}) => `${writtenSelector(left)} ${writtenSelector(right)}`,
  BinaryExpression: ({operator, left, right}) => operator === '+' ? `${orStandIn(left)}${orStandIn(right)}` : ''
};

/**
 * @param {any} argument
 * @returns {string} the selector as far as it is written out, with a stand-in name for a part that isn't
 */
export const writtenSelector = argument => {
  const value = memberReads.unwrapped(argument);
  return readers[value?.type]?.(value) ?? '';
};

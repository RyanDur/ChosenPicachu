import {not} from '@ryandur/sand';
import {typeWrappers} from '../syntax/index.mjs';

/**
 * @param {any} node
 * @returns {any} the value inside its casts and its ?.
 */
const unwrapped = node => {
  const value = typeWrappers.removed(node);
  return value?.type === 'ChainExpression' ? unwrapped(value.expression) : value;
};

/**
 * @param {any} property
 * @param {boolean} computed
 * @returns {string | undefined} the name it reads, as a word or as text in brackets
 */
const nameOf = (property, computed) => {
  if (not(computed)) return property?.name;
  if (property?.type === 'Literal') return property.value;
  return property?.type === 'TemplateLiteral' && property.expressions.length === 0
    ? property.quasis[0].value.cooked : undefined;
};

/**
 * @param {any} node
 * @returns {string | undefined} the name of the member it reads, where it reads one
 */
const nameIn = node => {
  const member = unwrapped(node);
  return member.type === 'MemberExpression' ? nameOf(member.property, member.computed) : undefined;
};

export const memberReads = {unwrapped, nameOf, nameIn};

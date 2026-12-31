import {maybe} from '@ryandur/sand';
import {texts, typeWrappers} from '../syntax/index.mjs';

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
 * @returns {string} the name it reads, as a word or as text in brackets, and empty where it can't be told
 */
const nameOf = (property, computed) =>
  computed ? texts.writtenIn(property).orElse('') : maybe(property.name).orElse('');

/**
 * @param {any} node
 * @returns {string} the name of the member it reads, and empty where it reads none
 */
const nameIn = node => {
  const member = unwrapped(node);
  return member.type === 'MemberExpression' ? nameOf(member.property, member.computed) : '';
};

export const memberReads = {unwrapped, nameOf, nameIn};

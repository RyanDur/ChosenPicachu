import {maybe} from '@ryandur/sand';
import {texts, typeWrappers} from '../syntax/index.mjs';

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
const says = (word, value) =>
  maybe(typeWrappers.removed(value?.type === 'JSXExpressionContainer' ? value.expression : value))
    .mBind(texts.writtenIn).map(text => text === word).orElse(false);

export const writtenAttributes = {named, says};

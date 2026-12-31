import {not} from '@ryandur/sand';
import {texts} from './texts.mjs';

/**
 * @param {any} child
 * @returns {boolean} whether it writes anything: not a comment, and not only the space between two lines
 */
const isSeen = child => {
  if (child.type === 'JSXText') return /\S/.test(child.value);
  if (child.type !== 'JSXExpressionContainer') return true;
  const {expression} = child;
  return expression.type !== 'JSXEmptyExpression' && not(texts.holds(expression) && not(/\S/.test(expression.value)));
};

/**
 * @param {any} node a JSX element
 * @returns {readonly any[]} what it draws inside itself
 */
const seenIn = node => node.children.filter(isSeen);

export const children = {seenIn};

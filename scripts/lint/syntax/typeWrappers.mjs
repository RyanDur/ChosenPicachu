import {has} from '@ryandur/sand';

const wrapperTypes = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'ParenthesizedExpression']);

/** @type {(node: any) => boolean} */
const wraps = ({type}) => wrapperTypes.has(type);

/**
 * @param {any} node
 * @returns {any} the value inside its casts and parentheses
 */
const removed = node => has(node) && wraps(node) ? removed(node.expression) : node;

/**
 * @param {any} node
 * @returns {any} the outermost cast or parenthesis around it
 */
const outermost = node => wraps(node.parent) ? outermost(node.parent) : node;

export const typeWrappers = {wraps, removed, outermost};

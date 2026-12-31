import {empty, has} from '@ryandur/sand';
import {calls, functions, typeWrappers} from '../syntax/index.mjs';

const memoizers = new Set(['useCallback', 'memo']);

/** @type {(name: string) => boolean} */
const isPascalCase = name => /^[A-Z]/.test(name);

/**
 * @param {any} node
 * @returns {any} the function it is, through useCallback and memo
 */
const functionIn = node => {
  const value = typeWrappers.removed(node);
  if (empty(value)) return undefined;
  if (functions.holds(value)) return value;
  return value.type === 'CallExpression' && memoizers.has(calls.nameOf(value.callee)) ? functionIn(value.arguments[0]) : undefined;
};

const holderOf = ({parent, id}) => {
  if (parent.type === 'VariableDeclarator') return parent.id;
  return parent.type === 'Property' ? parent.key : id;
};

/**
 * @param {any} declared a function
 * @returns {string} the name it is declared under, through memo and forwardRef
 */
const declaredAs = declared => {
  const {parent} = declared;
  const isWrapped = parent.type === 'CallExpression' && parent.callee !== declared && calls.wrapsComponent(parent.callee);
  if (isWrapped) return declaredAs(parent);
  const holder = holderOf(declared);
  return has(holder) && holder.type === 'Identifier' ? holder.name : '';
};

/**
 * @param {any} name a JSX tag's name
 * @returns {boolean} whether it names a component, and not an element of the platform's
 */
const isTag = name => name.type === 'JSXMemberExpression' || (name.type === 'JSXIdentifier' && isPascalCase(name.name));

export const componentNames = {isPascalCase, functionIn, declaredAs, isTag};

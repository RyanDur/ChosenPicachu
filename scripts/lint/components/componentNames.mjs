import {has, maybe, nothing, some} from '@ryandur/sand';
import {calls, functions, names, typeWrappers} from '../syntax/index.mjs';

const memoizers = new Set(['useCallback', 'memo']);

/**
 * @param {any} node
 * @returns {import('@ryandur/sand').Maybe<any>} the function it is, through useCallback and memo
 */
const functionIn = node => maybe(typeWrappers.removed(node)).mBind(value => {
  if (functions.holds(value)) return some(value);
  return value.type === 'CallExpression' && memoizers.has(calls.nameOf(value.callee))
    ? functionIn(value.arguments[0]) : nothing();
});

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
const isTag = name => name.type === 'JSXMemberExpression' || (name.type === 'JSXIdentifier' && names.isPascalCase(name.name));

export const componentNames = {functionIn, declaredAs, isTag};

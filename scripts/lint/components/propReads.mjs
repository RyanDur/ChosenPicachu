import {not} from '@ryandur/sand';
import {elementAttributes} from '../elementAttributes.mjs';
import {functions, typeWrappers} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';

const branchTypes = new Set(['ConditionalExpression', 'LogicalExpression']);

/**
 * @param {any} name a JSX tag's name
 * @returns {boolean}
 */
const providesContext = name =>
  name.type === 'JSXMemberExpression' ? name.property.name === 'Provider' : name.name.endsWith('Provider');

const isGivenProps = tag => componentNames.isTag(tag) && not(providesContext(tag));

const attributeName = ({type, name, namespace}) =>
  type === 'JSXNamespacedName' ? `${namespace.name}:${name.name}` : name;

/**
 * @param {any} read an identifier or a member of the props
 * @returns {boolean} whether it is an attribute of a component, and not one an element takes
 */
const isForwarded = read => {
  const {parent: container} = typeWrappers.outermost(read);
  if (container.type !== 'JSXExpressionContainer' || container.parent.type !== 'JSXAttribute') return false;
  const {name, parent: opening} = container.parent;
  return isGivenProps(opening.name) && not(elementAttributes.takes(attributeName(name)));
};

/**
 * @param {any} element a JSX element
 * @param {any} declared a function
 * @returns {boolean} whether the function returns that element as its root, in any branch
 */
const isReturnedBy = (element, declared) => {
  const {parent} = element;
  if (parent === declared && declared.body === element) return true;
  if (parent.type === 'ReturnStatement') return functions.around(parent) === declared;
  return (branchTypes.has(parent.type) || typeWrappers.wraps(parent)) && isReturnedBy(parent, declared);
};

/**
 * @param {any} read
 * @param {any} declared the component that reads it
 * @returns {boolean} whether it is spread onto a component other than the one returned
 */
const isSpreadInside = (read, declared) => {
  const {parent: spread} = typeWrappers.outermost(read);
  return spread.type === 'JSXSpreadAttribute' && isGivenProps(spread.parent.name)
    && not(isReturnedBy(spread.parent.parent, declared));
};

export const propReads = {isForwarded, isSpreadInside};

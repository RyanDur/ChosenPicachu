import {empty, has, is, not} from '@ryandur/sand';
import {calls, joins, typeWrappers} from '../syntax/index.mjs';

const isLiteral = ({type}) => type.endsWith('Literal');

const isKeptProperty = ({type, computed, value}) => type === 'Property' && not(computed) && isWritten(value);

const writtenByType = {
  Identifier: () => true,
  TemplateLiteral: ({expressions}) => expressions.every(isWritten),
  BinaryExpression: ({operator, left, right}) => operator === '+' && isWritten(left) && isWritten(right),
  UnaryExpression: ({argument}) => isWritten(argument),
  ObjectExpression: ({properties}) => properties.every(isKeptProperty),
  MemberExpression: ({object, computed, property}) => isWritten(object) && (not(computed) || isLiteral(property)),
  CallExpression: ({callee, arguments: given}) => joins.ofClasses(callee) && given.every(isWritten)
};

/**
 * @param {any} node
 * @returns {boolean} whether the value is written out as it is, with nothing worked out, chosen or looked up
 */
const isWritten = node => {
  const value = typeWrappers.removed(node);
  return writtenByType[value.type]?.(value) ?? isLiteral(value);
};

/**
 * @param {any} node a class name
 * @returns {boolean} whether it is as given, read from a record by what is given, or answered by a call given only that
 */
const isLook = node => {
  const value = typeWrappers.removed(node);
  if (value.type === 'MemberExpression') return isLook(value.object) && (not(value.computed) || isLook(value.property));
  if (value.type !== 'CallExpression') return isWritten(value);
  return not(/^use[A-Z]/.test(calls.nameOf(value.callee))) && isLook(value.callee)
    && is(value.arguments.length) && value.arguments.every(isLook);
};

/**
 * @param {any} node
 * @returns {string} the name a value is read from: props, for props.onClick
 */
const readFrom = node => {
  const value = typeWrappers.removed(node);
  if (value.type === 'MemberExpression') return readFrom(value.object);
  return value.type === 'Identifier' ? value.name : '';
};

/**
 * @param {any} attribute a JSX attribute or a spread of them
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it adds nothing but a fixed value, what the component is given or a class picked by that
 */
const isAttribute = (attribute, given) => {
  if (attribute.type === 'JSXSpreadAttribute') return isWritten(attribute.argument);
  if (empty(attribute.value) || attribute.value.type !== 'JSXExpressionContainer') return true;
  const {expression} = attribute.value;
  if (attribute.name.name === 'className') return isLook(expression);
  const acts = /^(ref|on[A-Z].*)$/.test(attribute.name.name);
  return isWritten(expression) && (not(acts) || given.has(readFrom(expression)));
};

/**
 * @param {any} value
 * @returns {boolean} whether it writes words of its own beside what it is given, as `Part ${at}` does
 */
const addsWords = value => value.type === 'BinaryExpression' || value.type === 'TemplateLiteral' && has(value.expressions)
  && value.quasis.some(({value: {cooked}}) => /\S/.test(cooked));

/**
 * @param {any} node
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it is what the component is given, and not a part picked out of it, as user.name is
 */
const isChild = (node, given) => {
  const value = typeWrappers.removed(node);
  if (value.type === 'MemberExpression') return given.size === 1 && value.object.name === 'props';
  return not(addsWords(value)) && isWritten(value);
};

export const givenValues = {isWritten, isAttribute, isChild};

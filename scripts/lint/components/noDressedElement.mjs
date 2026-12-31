import {empty, has, is, not} from '@ryandur/sand';
import {functions, texts, typeWrappers} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';
import {givenValues} from './givenValues.mjs';

/**
 * @param {any} statement
 * @returns {boolean} whether it only gives a name to a value written as it is
 */
const namesAsGiven = statement => statement.type === 'VariableDeclaration'
  && is(statement.declarations.every(({init}) => has(init) && givenValues.isWritten(init)));

/**
 * @param {any} declared a function
 * @returns {any} what it returns, when returning it is all it does
 */
const onlyReturned = ({body}) => {
  if (body.type !== 'BlockStatement') return typeWrappers.removed(body);
  const last = body.body.at(-1);
  const isOnlyReturn = last?.type === 'ReturnStatement' && is(body.body.slice(0, -1).every(namesAsGiven));
  return isOnlyReturn ? typeWrappers.removed(last.argument) : undefined;
};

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
 * @param {any} node
 * @param {ReadonlySet<string>} given the names the component's props come in under
 * @returns {boolean} whether it is one element of the platform's, around nothing, what it is given or one more like it
 */
const onlyDressed = (node, given) => {
  if (node.type === 'JSXText') return true;
  if (node.type === 'JSXExpressionContainer') return givenValues.isChild(node.expression, given);
  if (node.type !== 'JSXElement' || componentNames.isTag(node.openingElement.name)) return false;
  const inside = node.children.filter(isSeen);
  return is(node.openingElement.attributes.every(attribute => givenValues.isAttribute(attribute, given)))
    && inside.length < 2 && is(inside.every(child => onlyDressed(child, given)));
};

/** @type {import('eslint').Rule.RuleModule} */
export const noDressedElement = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      dressed: '{{name}} only writes and dresses a {{tag}}, which is not a component: its caller writes the {{tag}} and its classes, '
        + 'and a look several places share is one class in src/styles (.claude/rules/components.md)'
    }
  },
  create: context => functions.each(declared => {
    const name = componentNames.declaredAs(declared);
    const element = onlyReturned(declared);
    if (not(componentNames.isPascalCase(name)) || empty(element) || element.type !== 'JSXElement') return;
    const given = new Set(context.sourceCode.getDeclaredVariables(declared)
      .filter(({defs}) => defs.some(({type}) => type === 'Parameter'))
      .map(variable => variable.name));
    if (not(onlyDressed(element, given))) return;
    context.report({node: declared, messageId: 'dressed', data: {name, tag: element.openingElement.name.name}});
  })
};

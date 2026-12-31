import {has, is, maybe, not, nothing, some} from '@ryandur/sand';
import {children, functions, names, typeWrappers} from '../syntax/index.mjs';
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
 * @returns {import('@ryandur/sand').Maybe<any>} what it returns, when returning it is all it does
 */
const onlyReturned = ({body}) => {
  if (body.type !== 'BlockStatement') return maybe(typeWrappers.removed(body));
  const last = body.body.at(-1);
  const isOnlyReturn = last?.type === 'ReturnStatement' && is(body.body.slice(0, -1).every(namesAsGiven));
  return isOnlyReturn ? maybe(typeWrappers.removed(last.argument)) : nothing();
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
  const inside = children.seenIn(node);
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
    if (not(names.isPascalCase(name))) return;
    const given = new Set(context.sourceCode.getDeclaredVariables(declared)
      .filter(({defs}) => defs.some(({type}) => type === 'Parameter'))
      .map(variable => variable.name));
    onlyReturned(declared)
      .mBind(element => element.type === 'JSXElement' && onlyDressed(element, given) ? some(element.openingElement.name.name) : nothing())
      .map(tag => context.report({node: declared, messageId: 'dressed', data: {name, tag}}));
  })
};

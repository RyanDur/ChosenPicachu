import {has, not} from '@ryandur/sand';
const globals = new Set(['document', 'navigator', 'window']);
const wayToThePage = new Set(['getRootNode', 'ownerDocument']);

/**
 * A reference to the page's document or window. ESLint's no-restricted-globals did this until Babel's scope manager
 * counted a TypeScript member's name, `window: string`, as a read of the global.
 * @param {import('estree').Node & {parent?: import('estree').Node & {key?: unknown}}} identifier
 */
const isTypeMember = identifier =>
  has(identifier.parent) && identifier.parent.type.startsWith('TS') && identifier.parent.key === identifier;

/**
 * A property's name as written, plain or quoted; a name only known when the code runs has none.
 * @param {import('estree').Node} key
 * @param {boolean} computed
 */
const nameOf = (key, computed) =>
  key.type === 'Literal' ? key.value : computed ? undefined : key.name;

/** @type {import('eslint').Rule.RuleModule} */
const noPageGlobals = {
  meta: {
    type: 'problem',
    messages: {
      reached: 'React code never reaches for the {{name}}; a vanilla build lives in its own directory',
      climbed: 'a walk from an element stays among the component\'s own parts; {{name}} reaches the page'
    }
  },
  create(context) {
    return {
      MemberExpression(member) {
        const name = nameOf(member.property, member.computed);
        if (wayToThePage.has(name)) context.report({node: member.property, messageId: 'climbed', data: {name}});
      },
      'ObjectPattern > Property'(property) {
        const name = nameOf(property.key, property.computed);
        if (wayToThePage.has(name)) context.report({node: property.key, messageId: 'climbed', data: {name}});
      },
      'Program:exit'(program) {
        const scope = context.sourceCode.getScope(program);
        scope.through
          .filter(reference => globals.has(reference.identifier.name) && not(isTypeMember(reference.identifier)))
          .forEach(reference => context.report({
            node: reference.identifier, messageId: 'reached', data: {name: reference.identifier.name}
          }));
      }
    };
  }
};

export const page = {rules: {'no-page-globals': noPageGlobals}};

import {has, not} from '@ryandur/sand';
const globals = new Set(['document', 'navigator', 'window']);
const pageAccessors = new Set(['getRootNode', 'ownerDocument']);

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
      climbed: 'React code takes no walk through the page, and {{name}} reaches it'
    }
  },
  create(context) {
    return {
      MemberExpression(member) {
        const name = nameOf(member.property, member.computed);
        if (pageAccessors.has(name)) context.report({node: member.property, messageId: 'climbed', data: {name}});
      },
      'ObjectPattern > Property'(property) {
        const name = nameOf(property.key, property.computed);
        if (pageAccessors.has(name)) context.report({node: property.key, messageId: 'climbed', data: {name}});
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

const timers = new Set(['clearInterval', 'clearTimeout', 'setInterval', 'setTimeout']);
const clockObjects = new Set(['Date', 'performance']);

/**
 * The browser object an expression names, bare or read from a page: `Date`, `page.Date`.
 * @param {import('estree').Node | null | undefined} node
 */
const namedLast = node => {
  if (node?.type === 'MemberExpression') return nameOf(node.property, node.computed);
  return node?.type === 'Identifier' ? node.name : undefined;
};

/** @type {import('eslint').Rule.RuleModule} */
const noBrowserClock = {
  meta: {
    type: 'problem',
    messages: {
      clock: 'Only browserClock reads {{name}}: ask the page\'s time for now(), from usePageTime() or as it was handed in',
      timer: 'Only browserClock reads {{name}}: wait by the page\'s time, with after() or every()'
    }
  },
  create(context) {
    const refuse = (node, messageId, name) => context.report({node, messageId, data: {name}});
    return {
      MemberExpression(member) {
        const name = nameOf(member.property, member.computed);
        if (timers.has(name)) refuse(member, 'timer', name);
        if (name === 'now' && clockObjects.has(namedLast(member.object)))
          refuse(member, 'clock', `${namedLast(member.object)}.now`);
      },
      'ObjectPattern > Property'(property) {
        const name = nameOf(property.key, property.computed);
        if (timers.has(name)) refuse(property, 'timer', name);
      },
      'VariableDeclarator[id.type="ObjectPattern"]'({id, init}) {
        id.properties
          .filter(({type, key, computed}) =>
            type === 'Property' && nameOf(key, computed) === 'now' && clockObjects.has(namedLast(init)))
          .forEach(property => refuse(property, 'clock', `${namedLast(init)}.now`));
      },
      'NewExpression[arguments.length=0]'(made) {
        if (namedLast(made.callee) === 'Date') refuse(made, 'clock', 'new Date()');
      },
      CallExpression(call) {
        if (namedLast(call.callee) === 'Date') refuse(call, 'clock', 'Date()');
      },
      'Program:exit'(program) {
        context.sourceCode.getScope(program).through
          .filter(({identifier}) => timers.has(identifier.name) && not(isTypeMember(identifier)))
          .forEach(({identifier}) => refuse(identifier, 'timer', identifier.name));
      }
    };
  }
};

export const page = {rules: {'no-page-globals': noPageGlobals, 'no-browser-clock': noBrowserClock}};

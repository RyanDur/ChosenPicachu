import {testCalls} from './testCalls.mjs';

const runners = new Set(['test', 'it', 'describe']);

/** @type {import('eslint').Rule.RuleModule} */
export const parameterizedForDrift = {
  meta: {
    type: 'problem',
    messages: {
      drift: 'a parameterized test guards drift only: one behavior across browsers, operating systems, engines, the site\'s ' +
        'builds of one feature, or every page in the site\'s page list; disable this rule with a reason that names the drift'
    }
  },
  create: context => ({
    'MemberExpression[property.name=/^(each|for)$/]': node => {
      const root = testCalls.rootOf(node.object);
      if (root.type === 'Identifier' && runners.has(root.name)) context.report({node, messageId: 'drift'});
    }
  })
};

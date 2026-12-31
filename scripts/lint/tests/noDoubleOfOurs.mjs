import {not} from '@ryandur/sand';
import {testCalls} from './testCalls.mjs';

/**
 * The page is read through these alone: console to hear what it reported, and scrollTo, which jsdom does not
 * carry out, to hear where it scrolled.
 * @param {any[]} args
 * @returns {boolean}
 */
const onlyListens = ([spiedOn, method]) => testCalls.spelled(spiedOn) === 'console'
  || ['window', 'Element.prototype'].includes(testCalls.spelled(spiedOn)) && testCalls.spelled(method) === 'scrollTo';

/** @type {import('eslint').Rule.RuleModule} */
export const noDoubleOfOurs = {
  meta: {
    type: 'problem',
    messages: {
      spied: 'a spy may only listen, on console or scrollTo; render the real thing and read what a reader meets',
      silenced: 'a spy on console only listens; a warning printed during the run is a defect, never something to silence',
      mocked: 'the world is stubbed only at its edge, the network through msw; render the real collaborators',
      replaced: 'a spec never replaces a method of the platform\'s or ours; render the real thing and read what a reader meets'
    }
  },
  create: context => ({
    'CallExpression[callee.object.name="vi"][callee.property.name="spyOn"]': node => {
      if (not(onlyListens(node.arguments))) context.report({node, messageId: 'spied'});
      const chained = node.parent.type === 'MemberExpression' && node.parent.object === node ? testCalls.spelled(node.parent.property) : '';
      if (testCalls.spelled(node.arguments[0]) === 'console' && chained.startsWith('mock')) context.report({node, messageId: 'silenced'});
    },
    'CallExpression[callee.object.name="vi"][callee.property.name=/^(mock|doMock|importMock|stubGlobal)$/]': node =>
      context.report({node, messageId: 'mocked'}),
    'AssignmentExpression > MemberExpression.left[object.property.name="prototype"]': node =>
      context.report({node, messageId: 'replaced'}),
    'CallExpression[callee.object.name="Object"][callee.property.name="defineProperty"][arguments.0.property.name="prototype"]': node =>
      context.report({node, messageId: 'replaced'})
  })
};

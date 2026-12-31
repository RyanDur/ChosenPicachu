import {is, not} from '@ryandur/sand';
import {functions} from '../syntax/index.mjs';
import {testCalls} from './testCalls.mjs';

const finders = /^(getBy[A-Z]\w*|locator|frameLocator)$/;
const picks = /^(first|last|nth|and|or)$/;

const picksAmongFound = ({callee, arguments: given}) => {
  const asked = testCalls.spelled(callee.property);
  return picks.test(asked) || asked === 'all' && given.length === 0 ||
    asked === 'filter' && not(is(given[0]) && functions.holds(given[0]));
};

/** @type {import('eslint').Rule.RuleModule} */
export const throughPageObjects = {
  meta: {
    type: 'problem',
    messages: {
      past: 'a journey acts and asks through a page object in e2e/__test_support, in the words of the person it follows; ' +
        'only the page object finds an element or picks one of several, and the expect stays in the journey (.claude/rules/journeys.md)'
    }
  },
  create: context => ({
    'CallExpression[callee.type="MemberExpression"]': node => {
      if (finders.test(testCalls.spelled(node.callee.property)) || picksAmongFound(node)) context.report({node: node.callee.property, messageId: 'past'});
    }
  })
};

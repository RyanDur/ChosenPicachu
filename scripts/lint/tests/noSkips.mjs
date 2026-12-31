import {testCalls} from './testCalls.mjs';

const skips = new Set(['skip', 'fixme']);

/** @type {import('eslint').Rule.RuleModule} */
export const noSkips = {
  meta: {
    type: 'problem',
    messages: {
      skipped: 'no journey is skipped: its tags name the engines and devices it runs on (.claude/rules/journeys.md)'
    }
  },
  create: context => ({
    'CallExpression > .callee': callee => {
      if (skips.has(testCalls.spelled(callee.type === 'MemberExpression' ? callee.property : callee))) {
        context.report({node: callee, messageId: 'skipped'});
      }
    }
  })
};

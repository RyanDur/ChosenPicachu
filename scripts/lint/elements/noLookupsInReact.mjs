import {memberReads} from './memberReads.mjs';

const lookups = new Set([
  'querySelector', 'querySelectorAll', 'closest', 'matches', 'getElementById', 'getElementsByClassName',
  'getElementsByTagName', 'getElementsByName', 'namedItem', 'elementFromPoint', 'elementsFromPoint',
  'createTreeWalker', 'createNodeIterator', 'assignedElements', 'assignedNodes', 'composedPath', 'caretPositionFromPoint'
]);
const walks = new Set([
  'parentElement', 'parentNode', 'firstElementChild', 'lastElementChild', 'nextElementSibling',
  'previousElementSibling', 'offsetParent', 'childNodes', 'firstChild', 'lastChild', 'nextSibling', 'previousSibling',
  'tHead', 'tBodies', 'tFoot', 'assignedSlot', 'ownerElement', 'selectedOptions', 'commandForElement'
]);

/** @type {import('eslint').Rule.RuleModule} */
export const noLookupsInReact = {
  meta: {
    type: 'problem',
    messages: {
      lookup: 'React code takes an element from its own handler, its state or context, or a ref under '
        + 'components.md\'s reasons, never by a lookup or a walk through the page'
    }
  },
  create: context => ({
    CallExpression: call => {
      if (lookups.has(memberReads.nameIn(call.callee))) context.report({node: call, messageId: 'lookup'});
    },
    MemberExpression: member => {
      if (walks.has(memberReads.nameOf(member.property, member.computed))) context.report({node: member, messageId: 'lookup'});
    },
    'ObjectPattern > Property': property => {
      if (walks.has(memberReads.nameOf(property.key, property.computed))) context.report({node: property.key, messageId: 'lookup'});
    }
  })
};

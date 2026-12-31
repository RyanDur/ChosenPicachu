import {not} from '@ryandur/sand';
import {openingParts} from './openingParts.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export const stepOpensWithItsHeading = {
  meta: {
    type: 'problem',
    messages: {unheaded: 'a step opens with its StepHeading, so a reader moving by headings reaches every step'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name="Step"]': node => {
      if (not(openingParts.isFirst(node, 'StepHeading'))) context.report({node: node.openingElement, messageId: 'unheaded'});
    }
  })
};

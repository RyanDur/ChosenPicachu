import {not} from '@ryandur/sand';
import {openingParts} from './openingParts.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export const fieldsetOpensWithItsLegend = {
  meta: {
    type: 'problem',
    messages: {unnamed: 'a fieldset is named by the legend that opens it, off screen when the group shows its own heading'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name="fieldset"]': node => {
      if (not(openingParts.isFirst(node, 'legend'))) context.report({node: node.openingElement, messageId: 'unnamed'});
    }
  })
};

import {heldSpaces} from './heldSpaces.mjs';
import {wordsBesideElements} from './wordsBesideElements.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export const breaksBetweenWords = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: {
      beside: 'prose breaks between two words, never beside an element; join the line or move a word across the break',
      joined: 'a line break beside an element drops the space between it and this word; keep the word on the element\'s line'
    }
  },
  create: context => ({
    JSXText: wordsBesideElements(context),
    JSXExpressionContainer: heldSpaces(context)
  })
};

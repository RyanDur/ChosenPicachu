import {is} from '@ryandur/sand';
import {writtenAttributes} from './writtenAttributes.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export const opensThroughModalOpener = {
  meta: {
    type: 'problem', schema: [], docs: {description: 'a button that opens a dialog is a ModalOpener'},
    messages: {unfocused: 'Safari gives a pressed button no focus, so its dialog has nowhere to give the focus back to; write a ModalOpener'}
  },
  create: context => ({
    'JSXOpeningElement[name.name="button"]': node => {
      const command = writtenAttributes.named(node, 'command');
      if (is(command) && writtenAttributes.says('show-modal', command.value)) context.report({node, messageId: 'unfocused'});
    }
  })
};

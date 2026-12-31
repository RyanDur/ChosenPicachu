/** @type {import('eslint').Rule.RuleModule} */
export const noFooterInDialog = {
  meta: {
    type: 'problem',
    messages: {landmark: 'a footer inside a dialog is a second landmark; the dialog\'s actions sit in its form'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name=/^(dialog|Modal)$/] JSXOpeningElement[name.name="footer"]': node =>
      context.report({node, messageId: 'landmark'})
  })
};

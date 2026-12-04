/** @type {import('eslint').Rule.RuleModule} */
const noJsonDefaultImport = {
  meta: {
    type: 'problem',
    messages: {
      json: 'a JSON file is read by its default; the data lives in a .ts module beside the page that owns it, ' +
        'exported by name'
    }
  },
  create(context) {
    return {
      ImportDeclaration(declaration) {
        const isJson = String(declaration.source.value).endsWith('.json');
        const byDefault = declaration.specifiers.some(specifier => specifier.type === 'ImportDefaultSpecifier');
        if (isJson && byDefault) context.report({node: declaration, messageId: 'json'});
      }
    };
  }
};

export const modules = {rules: {'no-json-default-import': noJsonDefaultImport}};

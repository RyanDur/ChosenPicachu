const fromJson = node => node.source?.type === 'Literal' && String(node.source.value).endsWith('.json');

/** @type {import('eslint').Rule.RuleModule} */
const noJsonImport = {
  meta: {
    type: 'problem',
    messages: {
      json: 'a JSON file is read only by its default; the data lives in a .ts module beside the page that owns it, ' +
        'exported by name'
    }
  },
  create(context) {
    const refused = node => {
      if (fromJson(node)) context.report({node, messageId: 'json'});
    };
    return {
      ImportDeclaration: refused,
      ExportNamedDeclaration: refused,
      ExportAllDeclaration: refused,
      ImportExpression: refused
    };
  }
};

export const modules = {rules: {'no-json-import': noJsonImport}};

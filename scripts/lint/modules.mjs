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

const datePackage = /^(@date-fns\/tz|date-fns)(\/|$)/;

/** @type {import('eslint').Rule.RuleModule} */
const datesFromOneFolder = {
  meta: {
    type: 'problem',
    messages: {
      dates: 'src/components/dates alone reads {{from}}: ask it for the day, the count or the time, or add to it what ' +
        'it doesn’t answer yet'
    }
  },
  create(context) {
    const refused = node => {
      if (node.source?.type === 'Literal' && datePackage.test(String(node.source.value)))
        context.report({node, messageId: 'dates', data: {from: String(node.source.value)}});
    };
    return {
      ImportDeclaration: refused,
      ExportNamedDeclaration: refused,
      ExportAllDeclaration: refused,
      ImportExpression: refused,
      'Identifier[name="Temporal"]': node => context.report({node, messageId: 'dates', data: {from: 'Temporal'}})
    };
  }
};

export const modules = {rules: {'no-json-import': noJsonImport, 'dates-from-one-folder': datesFromOneFolder}};

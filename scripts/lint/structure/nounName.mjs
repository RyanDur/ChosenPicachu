import {has, maybe, not} from '@ryandur/sand';
import {declarations} from './declarations.mjs';
import {refusedWords} from './refusedWords.mjs';
import {sitePaths} from './sitePaths.mjs';

export const nounName = {
  meta: {
    type: 'problem',
    docs: {description: 'a type and an exported value have a noun for a name, never an article, a question word or a clause'},
    schema: [],
    messages: {broken: '{{name}} has {{word}} in it; name it with the noun for what it is (.claude/rules/modules.md)'}
  },
  create: context => {
    const file = sitePaths.fromRoot(context.filename);
    const program = context.sourceCode.ast;
    const builders = file.includes('/__test_support/') ? declarations.namesIn(program, declarations.isFunction) : new Set();
    const leftToComponentName = file.endsWith('.tsx') ? declarations.namesIn(program, declarations.isComponent) : new Set();
    const read = new Set();
    /** @param {any} id */
    const readName = id => {
      // an export name in quotes is a string, which has a value and no name
      const name = maybe(id.name).orElse(id.value);
      if (read.has(name)) return;
      read.add(name);
      const named = builders.has(name) ? name.replace(/^an?(?=[A-Z])/, '') : name;
      const word = refusedWords.inName(named);
      if (has(word)) context.report({node: id, messageId: 'broken', data: {name, word}});
    };
    /** @param {any} id */
    const readValue = id => {
      if (not(leftToComponentName.has(id.name))) readName(id);
    };
    return {
      'TSTypeAliasDeclaration, TSInterfaceDeclaration, TSEnumDeclaration': ({id}) => readName(id),
      ExportNamedDeclaration: ({declaration, source, specifiers}) => {
        specifiers.filter(({local, exported}) => not(has(source)) || local.name !== exported.name)
          .forEach(({exported}) => readValue(exported));
        if (not(has(declaration))) return;
        // ESLint counts a function's parameters among the variables it declares
        context.sourceCode.getDeclaredVariables(declaration)
          .filter(({defs}) => defs.every(({type}) => type !== 'Parameter'))
          .forEach(({identifiers: [id]}) => readValue(id));
      },
      'ExportAllDeclaration[exported]': ({exported}) => readValue(exported)
    };
  }
};

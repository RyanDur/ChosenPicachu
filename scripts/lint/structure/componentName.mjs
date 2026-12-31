import {has, not} from '@ryandur/sand';
import {declarations} from './declarations.mjs';
import {refusedWords} from './refusedWords.mjs';

export const componentName = {
  meta: {
    type: 'problem',
    docs: {description: 'a component has a noun for its name, never an article, a question word or a clause'},
    schema: [],
    messages: {broken: '{{name}} has {{word}} in it; name a component with the noun for what it is (.claude/rules/components.md)'}
  },
  create: context => {
    /** @param {any} declared */
    const read = declared => {
      if (not(has(declared.id)) || declared.id.type !== 'Identifier' || not(declarations.isComponent(declared))) return;
      const word = refusedWords.inComponentName(declared.id.name);
      if (has(word)) context.report({node: declared.id, messageId: 'broken', data: {name: declared.id.name, word}});
    };
    return {VariableDeclarator: read, FunctionDeclaration: read};
  }
};

import {is, not} from '@ryandur/sand';
import {joins, texts} from '../syntax/index.mjs';
import {classPositions} from './classPositions.mjs';

const wornInOrder = given => is(given.length) && given[0].type === 'Literal'
  ? given.filter(texts.holds).flatMap(({value}) => texts.words(value)) : [];

const firstWorn = node => {
  if (not(node)) return [];
  if (node.type === 'ArrowFunctionExpression') return firstWorn(node.body);
  if (node.type === 'CallExpression') return joins.ofClasses(node.callee) ? wornInOrder(node.arguments) : [];
  return texts.holds(node) ? texts.words(node.value) : [];
};

/** @param {ReturnType<typeof import('./sheetClassesOver.mjs').sheetClassesOver>} sheetClasses */
export const ownClassFirstAmong = sheetClasses => ({
  meta: {type: 'problem', messages: {
    behind: '"{{name}}" is this element\'s own class and comes first, before the shared words it wears'
  }},
  create: context => {
    const {own} = sheetClasses();
    return classPositions(node => {
      const names = firstWorn(node);
      const mine = names.find(name => own.has(name));
      if (typeof mine === 'string' && not(own.has(names[0]))) context.report({node, messageId: 'behind', data: {name: mine}});
    });
  }
});

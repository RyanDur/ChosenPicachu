import {has, maybe, not} from '@ryandur/sand';
import {texts} from '../syntax/index.mjs';
import {classPositions} from './classPositions.mjs';
import {looks} from './looks.mjs';

/**
 * @param {any} node a template, whose word that runs into a value is only the start of a class
 * @returns {readonly {at: any, names: readonly string[], prefixes: readonly string[]}[]}
 */
const wornInTemplate = node => node.quasis.map(({value: {cooked}}, place) => {
  const isLast = place === node.quasis.length - 1;
  const [prefix] = isLast ? [''] : maybe(cooked.match(/\S*$/)).orElse(['']);
  return {
    at: node,
    names: texts.words(cooked.slice(0, cooked.length - prefix.length)),
    prefixes: has(prefix) ? [prefix] : []
  };
});

const worn = node => {
  if (not(node)) return [];
  if (texts.holds(node)) return [{at: node, names: texts.words(node.value), prefixes: []}];
  return node.type === 'TemplateLiteral' ? wornInTemplate(node) : looks.partsRead(node).flatMap(worn);
};

/** @param {(file: string, text: string) => Set<string>} nearbyClasses */
export const classDefinedNear = nearbyClasses => ({
  meta: {type: 'problem', messages: {
    undefined: '"{{name}}" is read by no sheet beside this file, above it, or in src/styles; a class an element wears is one a sheet near it reads',
    unopened: 'no class begins "{{prefix}}"; a class an element wears is one a sheet reads'
  }},
  create: context => {
    const near = nearbyClasses(context.filename, context.sourceCode.text);
    const opens = prefix => [...near].some(name => name.startsWith(prefix));
    return classPositions(node => worn(node).forEach(({at, names, prefixes}) => {
      prefixes.filter(prefix => not(opens(prefix)))
        .forEach(prefix => context.report({node: at, messageId: 'unopened', data: {prefix}}));
      names.filter(name => not(near.has(name)))
        .forEach(name => context.report({node: at, messageId: 'undefined', data: {name}}));
    }));
  }
});

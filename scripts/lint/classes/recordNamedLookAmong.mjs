import {not} from '@ryandur/sand';
import {texts} from '../syntax/index.mjs';
import {looks} from './looks.mjs';

/** @type {(property: any) => boolean} */
const keepsText = ({type, value}) => type === 'Property' && texts.holds(value);

/**
 * @param {any} record an object written out
 * @returns {readonly string[]} the words of a record that holds only strings, two or more, and none for any other
 */
const wordsKept = ({properties}) => {
  const kept = properties.filter(keepsText).map(({value}) => value.value);
  return kept.length > 1 && kept.length === properties.length ? kept.flatMap(texts.words) : [];
};

/** @param {ReturnType<typeof import('./sheetClassesOver.mjs').sheetClassesOver>} sheetClasses */
export const recordNamedLookAmong = sheetClasses => ({
  meta: {type: 'problem', messages: {
    unnamed: 'a record of classes goes in a constant whose name ends in Look, so class-defined reads it (.claude/rules/components.md)'
  }},
  create: context => {
    const {own, shared} = sheetClasses();
    /**
     * @param {string} word one with no dash can be a class and an everyday word at once, as closed is
     * @returns {boolean}
     */
    const isPlainlyClass = word => word.includes('-') && (own.has(word) || shared.has(word));
    return {
      ObjectExpression: node => {
        const words = wordsKept(node);
        const holdsClasses = words.length > 0 && words.every(isPlainlyClass);
        if (holdsClasses && not(looks.reads(node))) context.report({node, messageId: 'unnamed'});
      }
    };
  }
});

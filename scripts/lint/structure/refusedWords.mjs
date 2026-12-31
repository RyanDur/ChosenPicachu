import {not} from '@ryandur/sand';

/** @param {string} name */
const wordsIn = name => name.match(/[A-Z]?[a-z0-9]+|[A-Z]+(?![a-z])/g) ?? [];
const refusedNameWords = new Set([
  'a', 'an', 'the',
  'what', 'why', 'how', 'where', 'when', 'which', 'whether', 'who', 'whom', 'whose',
  'that'
]);
const refusedComponentWords = new Set([...refusedNameWords, 'we', 'you', 'it', 'once', 'until', 'to', 'as']);

/**
 * @param {string} name
 * @param {Set<string>} refused
 */
const refusedWordIn = (name, refused) => wordsIn(name).find((word, at, words) => {
  const isLetter = at === words.length - 1 && word === 'A';
  return refused.has(word.toLowerCase()) && not(isLetter);
});

export const refusedWords = {
  inName: name => refusedWordIn(name, refusedNameWords),
  inComponentName: name => refusedWordIn(name, refusedComponentWords)
};

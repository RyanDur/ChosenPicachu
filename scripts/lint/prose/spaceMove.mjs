import {empty, maybe, not} from '@ryandur/sand';
import {limit} from '../wrap.mjs';
import {indentOfLine} from './indentOfLine.mjs';

/**
 * A line of prose that ends in a held space, and the line after its break.
 * @typedef {{
 *   spaceAt: number, nextAt: number, lineAt: number, newline: string,
 *   before: {text: string, holdsString: boolean},
 *   next: {text: string, indent: string, holdsString: boolean}
 * }} BrokenLine
 */

/**
 * A way to put the space between two words, with each line it leaves. max-len lets a line that holds a string run long.
 * @typedef {{
 *   lines: {text: string, holdsString: boolean, lengthAllowed: number}[],
 *   fix: (fixer: import('eslint').Rule.RuleFixer) => import('eslint').Rule.Fix
 * }} Move
 */

export const endsInWord = /[^\s<>{}]$/;
export const startsWithMarkup = /^[<{]/;
export const lastWordOfLine = /^(.*\S)( +)([^\s<>{}]+)$/;
export const firstWordOfLine = /^([^\s<>{}]+) +(\S.*)$/;

/**
 * @param {BrokenLine} broken
 * @returns {Move}
 */
const linesJoined = ({spaceAt, nextAt, before, next}) => ({
  lines: [{
    text: `${before.text} ${next.text}`,
    holdsString: before.holdsString || next.holdsString,
    lengthAllowed: limit
  }],
  fix: fixer => fixer.replaceTextRange([spaceAt, nextAt], ' ')
});

/**
 * @param {BrokenLine} broken
 * @returns {Move[]}
 */
const lastWordMovedDown = ({nextAt, lineAt, newline, before, next}) => {
  const found = before.text.match(lastWordOfLine);
  if (empty(found) || not(endsInWord.test(found[1]))) return [];
  const [, kept, , word] = found;
  const indent = before.text.match(indentOfLine)[0];
  return [{
    lines: [
      {text: kept, holdsString: before.holdsString, lengthAllowed: Math.max(limit, before.text.length)},
      {text: `${indent}${word} ${next.text}`, holdsString: next.holdsString, lengthAllowed: limit}
    ],
    fix: fixer => fixer.replaceTextRange([lineAt + kept.length, nextAt], `${newline}${indent}${word} `)
  }];
};

/**
 * @param {BrokenLine} broken
 * @returns {Move[]}
 */
const nextWordMovedUp = ({spaceAt, nextAt, newline, before, next}) => {
  const found = next.text.match(firstWordOfLine);
  if (empty(found) || startsWithMarkup.test(found[2])) return [];
  const [, word, rest] = found;
  return [{
    lines: [
      {text: `${before.text} ${word}`, holdsString: before.holdsString, lengthAllowed: limit},
      {
        text: `${next.indent}${rest}`,
        holdsString: next.holdsString,
        lengthAllowed: Math.max(limit, next.indent.length + next.text.length)
      }
    ],
    fix: fixer => fixer.replaceTextRange([spaceAt, nextAt + word.length + 1], ` ${word}${newline}${next.indent}`)
  }];
};

/**
 * @param {BrokenLine} broken
 * @returns {Move['fix'] | null}
 */
export const spaceMove = broken => {
  const moves = [linesJoined(broken), ...lastWordMovedDown(broken), ...nextWordMovedUp(broken)];
  const within = moves.find(({lines}) => lines.every(({text, lengthAllowed}) => text.length <= lengthAllowed));
  const exempted = moves.find(({lines}) => lines.every(({text, holdsString}) => text.length <= limit || holdsString));
  return maybe(within).or(() => maybe(exempted)).map(({fix}) => fix).orNull();
};

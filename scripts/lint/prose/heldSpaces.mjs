import {empty, has, maybe, not} from '@ryandur/sand';
import {limit} from '../wrap.mjs';
import {indentOfLine} from './indentOfLine.mjs';

const stringTokenTypes = new Set(['String', 'Template']);
export const spaceClosedAtLineEnd = /^}[ \t]*\r?\n/;
export const endsInWord = /[^\s<>{}]$/;
export const startsWithMarkup = /^[<{]/;
export const lineBreakAhead = /^[ \t]*\r?\n(?:[ \t]*\r?\n)*([ \t]*)/;
export const lastWordOfLine = /^(.*\S)( +)([^\s<>{}]+)$/;
export const firstWordOfLine = /^([^\s<>{}]+) +(\S.*)$/;

/**
 * A space held in `{' '}` at a line's end, which JSX needs only because the break sits beside an element.
 *
 * @param {import('eslint').Rule.RuleContext} context
 * @returns {(held: any) => void}
 */
export const heldSpaces = context => {
  const source = context.sourceCode;
  /**
   * @param {import('eslint').AST.Token} token
   * @param {number} line
   * @returns {boolean}
   */
  const onLine = (token, line) => token.loc.start.line <= line && token.loc.end.line >= line;
  /**
   * @param {import('eslint').AST.Token} token
   * @returns {boolean}
   */
  const heldAtLineEnd = token => token.value === "' '" && spaceClosedAtLineEnd.test(source.text.slice(token.range[1]));
  /**
   * @param {number} line
   * @returns {boolean}
   */
  const stringsOn = line =>
    source.ast.tokens.some(token =>
      stringTokenTypes.has(token.type) && not(heldAtLineEnd(token)) && onLine(token, line));
  /**
   * @param {string} text
   * @param {boolean} exemptLine
   * @returns {boolean}
   */
  const fits = (text, exemptLine) => text.length <= limit || exemptLine;
  return held => {
    const {expression, parent} = held;
    if (expression.type !== 'Literal' || expression.value !== ' ') return;
    if (parent.type !== 'JSXElement' && parent.type !== 'JSXFragment') return;
    const report = fix => context.report({node: held, messageId: 'beside', fix});
    const lineNumber = held.loc.start.line;
    const textBeforeSpace = source.text.slice(held.range[0] - held.loc.start.column, held.range[0]);
    if (textBeforeSpace.trim() === '') return report(null);
    const lineBreak = source.text.slice(held.range[1]).match(lineBreakAhead);
    if (empty(lineBreak)) return;
    const nextAt = held.range[1] + lineBreak[0].length;
    const nextLineNumber = source.getLocFromIndex(nextAt).line;
    const nextLineIndent = lineBreak[1];
    const newline = lineBreak[0].includes('\r') ? '\r\n' : '\n';
    const proseIndent = textBeforeSpace.match(indentOfLine)[0];
    const nextLineText = source.lines[nextLineNumber - 1].trimStart();
    const lineStart = held.range[0] - textBeforeSpace.length;
    const stringOnThisLine = stringsOn(lineNumber);
    const stringOnNextLine = stringsOn(nextLineNumber);

    const moves = [
      {lines: [[`${textBeforeSpace} ${nextLineText}`, stringOnThisLine || stringOnNextLine, 0]], fix: fixer => fixer.replaceTextRange([held.range[0], nextAt], ' ')}
    ];

    const wordBeforeBreak = textBeforeSpace.match(lastWordOfLine);
    if (has(wordBeforeBreak) && endsInWord.test(wordBeforeBreak[1])) {
      const [, kept, , word] = wordBeforeBreak;
      moves.push({
        lines: [[kept, stringOnThisLine, textBeforeSpace.length], [`${proseIndent}${word} ${nextLineText}`, stringOnNextLine, 0]],
        fix: fixer => fixer.replaceTextRange([lineStart + kept.length, nextAt], `${newline}${proseIndent}${word} `)
      });
    }

    const wordAfterBreak = nextLineText.match(firstWordOfLine);
    if (has(wordAfterBreak) && not(startsWithMarkup.test(wordAfterBreak[2]))) {
      const [, word, rest] = wordAfterBreak;
      moves.push({
        lines: [[`${textBeforeSpace} ${word}`, stringOnThisLine, 0], [`${nextLineIndent}${rest}`, stringOnNextLine, nextLineIndent.length + nextLineText.length]],
        fix: fixer => fixer.replaceTextRange([held.range[0], nextAt + word.length + 1], ` ${word}${newline}${nextLineIndent}`)
      });
    }

    const within = moves.find(move => move.lines.every(([text, , was]) => text.length <= Math.max(limit, was)));
    const exempted = moves.find(move => move.lines.every(([text, exemptLine]) => fits(text, exemptLine)));
    return report(maybe(within).or(() => maybe(exempted)).map(move => move.fix).orNull());
  };
};

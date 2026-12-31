import {empty, not} from '@ryandur/sand';
import {spaceMove} from './spaceMove.mjs';

const stringTokenTypes = new Set(['String', 'Template']);
export const spaceClosedAtLineEnd = /^}[ \t]*\r?\n/;
export const lineBreakAhead = /^[ \t]*\r?\n(?:[ \t]*\r?\n)*([ \t]*)/;

/**
 * @param {any} container
 * @returns {boolean}
 */
const holdsSpaceInProse = ({expression, parent}) => expression.type === 'Literal' && expression.value === ' ' &&
  (parent.type === 'JSXElement' || parent.type === 'JSXFragment');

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
   * @param {any} held
   * @param {string} lineBefore
   * @param {RegExpMatchArray} lineBreakMatch
   * @returns {import('./spaceMove.mjs').BrokenLine}
   */
  const brokenLine = (held, lineBefore, [lineBreak, nextIndent]) => {
    const spaceAt = held.range[0];
    const nextAt = held.range[1] + lineBreak.length;
    const nextLine = source.getLocFromIndex(nextAt).line;
    return {
      spaceAt,
      nextAt,
      lineAt: spaceAt - lineBefore.length,
      newline: lineBreak.includes('\r') ? '\r\n' : '\n',
      before: {text: lineBefore, holdsString: stringsOn(held.loc.start.line)},
      next: {text: source.lines[nextLine - 1].trimStart(), indent: nextIndent, holdsString: stringsOn(nextLine)}
    };
  };
  return held => {
    if (not(holdsSpaceInProse(held))) return;
    const lineBefore = source.text.slice(held.range[0] - held.loc.start.column, held.range[0]);
    const report = fix => context.report({node: held, messageId: 'beside', fix});
    if (lineBefore.trim() === '') return report(null);
    const lineBreak = source.text.slice(held.range[1]).match(lineBreakAhead);
    if (empty(lineBreak)) return;
    return report(spaceMove(brokenLine(held, lineBefore, lineBreak)));
  };
};

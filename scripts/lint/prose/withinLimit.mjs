import {has, maybe, not} from '@ryandur/sand';
import {limit} from '../wrap.mjs';
import {indentOfLine} from './indentOfLine.mjs';

const trailingSpaces = /[ \t]+$/;
const spaceBetweenWords = /\S(?= \S)/g;
const breakWithIndent = /^\r?\n([ \t]*)(?=[^\s<{])/;

/** max-len skips any line that holds a string, so a line of prose that holds one needs a rule of its own. */
/** @type {import('eslint').Rule.RuleModule} */
export const withinLimit = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: {long: 'this line of prose is {{length}} characters; break it between two words by {{limit}}'}
  },
  create(context) {
    const source = context.sourceCode;
    const newline = source.text.includes('\r\n') ? '\r\n' : '\n';
    /** @type {any[]} */
    const texts = [];
    /**
     * @param {any} text
     * @param {number} lineNumber
     * @returns {string}
     */
    const indentBelow = ({parent}, lineNumber) => {
      const indent = source.lines[lineNumber - 1].match(indentOfLine)[0];
      return parent.loc.start.line === lineNumber ? `${indent}  ` : indent;
    };
    /**
     * @param {string} lineText
     * @param {number} lineNumber
     * @returns {{text: any, at: number}[]}
     */
    const breaksOn = (lineText, lineNumber) => texts
      .filter(({loc}) => loc.start.line <= lineNumber && loc.end.line >= lineNumber)
      .flatMap(text => {
        const from = text.loc.start.line === lineNumber ? text.loc.start.column : 0;
        const to = text.loc.end.line === lineNumber ? text.loc.end.column : lineText.length;
        return [...lineText.slice(from, to).matchAll(spaceBetweenWords)]
          .map(({index}) => ({text, at: from + index + 1}));
      });
    return {
      JSXText: text => {
        texts.push(text);
      },
      'Program:exit': () => source.lines
        .map((lineText, index) => ({lineText, lineNumber: index + 1}))
        .filter(({lineText}) => lineText.length > limit)
        .forEach(({lineText, lineNumber}) => {
          const breaks = breaksOn(lineText, lineNumber);
          const lastBreakWithin = breaks.filter(({at}) => at <= limit).at(-1);
          if (not(has(lastBreakWithin))) return;
          const lineStart = source.getIndexFromLoc({line: lineNumber, column: 0});
          const endsAt = lineStart + lineText.length;
          const runningOn = texts.find(({range}) => range[0] < endsAt && range[1] > endsAt
            && source.text.slice(Math.max(range[0], lineStart), endsAt).trim() !== '');
          const lineEnd = maybe(runningOn)
            .mBind(({range}) => maybe(source.text.slice(endsAt, range[1]).match(breakWithIndent)));
          const nextIndent = lineEnd.map(([, indent]) => indent).orElse(indentBelow(lastBreakWithin.text, lineNumber));
          const movedText = lineText.slice(lastBreakWithin.at).trimStart();
          const columnsMovedBack = lineText.length - movedText.length - nextIndent.length;
          const textShown = movedText.replace(trailingSpaces, '');
          const fitsOnceMoved = nextIndent.length + textShown.length <= limit;
          const breaksAgain = breaks.some(({at}) => at > lastBreakWithin.at && at - columnsMovedBack <= limit);
          if (not(fitsOnceMoved || breaksAgain)) return;
          const replacedTo = endsAt + lineEnd.map(([lineBreak]) => lineBreak.length).orElse(0);
          const textBeforeJoined = lineEnd.map(() => `${textShown} `).orElse(movedText);
          context.report({
            loc: {line: lineNumber, column: limit},
            messageId: 'long',
            data: {length: String(lineText.length), limit: String(limit)},
            fix: fixer => fixer.replaceTextRange([lineStart + lastBreakWithin.at, replacedTo],
              `${newline}${nextIndent}${textBeforeJoined}`)
          });
        })
    };
  }
};

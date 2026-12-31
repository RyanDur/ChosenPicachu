import {americanSpelling} from './americanSpelling.mjs';
import {breaksBetweenWords} from './breaksBetweenWords.mjs';
import {
  endsInWord,
  firstWordOfLine,
  lastWordOfLine,
  lineBreakAhead,
  spaceClosedAtLineEnd,
  startsWithMarkup
} from './heldSpaces.mjs';
import {indentOfLine} from './indentOfLine.mjs';
import {withinLimit} from './withinLimit.mjs';
import {breakThenWord, wordThenBreak} from './wordsBesideElements.mjs';

export const prose = {
  rules: {'breaks-between-words': breaksBetweenWords, 'within-the-limit': withinLimit, 'american-spelling': americanSpelling},
  patterns: {
    spaceClosedAtLineEnd,
    endsInWord,
    startsWithMarkup,
    lineBreakAhead,
    indentOfLine,
    lastWordOfLine,
    firstWordOfLine,
    breakThenWord,
    wordThenBreak
  }
};

import {americanSpelling} from './americanSpelling.mjs';
import {breaksBetweenWords} from './breaksBetweenWords.mjs';
import {lineBreakAhead, spaceClosedAtLineEnd} from './heldSpaces.mjs';
import {indentOfLine} from './indentOfLine.mjs';
import {endsInWord, firstWordOfLine, lastWordOfLine, startsWithMarkup} from './spaceMove.mjs';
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

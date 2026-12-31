import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {CodeState, scanProgress, ScanProgress} from './scanProgress';
import {canStart} from './canStart';
import {endOf} from './endOf';
import {opened} from './opened';

const codeEndBefore = ({text, lineCommentStartsByEnd}: ScanProgress, at: number): number => {
  const endBefore = (place: number): number => {
    const trimmed = text.slice(0, place).trimEnd().length;
    const walkedBack = Array.from({length: place - trimmed + 1}, (_, back) => place - back);
    return maybe(walkedBack.find(end => lineCommentStartsByEnd.has(end)))
      .mBind(end => maybe(lineCommentStartsByEnd.get(end)))
      .either(endBefore, () => trimmed);
  };
  return endBefore(at);
};

const pastLineComment = (scanning: ScanProgress): ScanProgress => {
  const {text, at, lineCommentStartsByEnd} = scanning;
  const end = endOf.line(text, at);
  return scanProgress.recorded({
    ...scanning, lineCommentStartsByEnd: new Map([...lineCommentStartsByEnd, [end, at]])
  }, at, end, 'comment');
};

const pastComment = (scanning: ScanProgress): Maybe<ScanProgress> => {
  const {text, at} = scanning;
  if (text.startsWith('//', at)) return some(pastLineComment(scanning));
  return endOf.comment(text, at, '/*', '*/')
    .map(end => scanProgress.recorded(scanning, at, end, 'comment'));
};

const pastLiteral = (scanning: ScanProgress): Maybe<ScanProgress> => {
  const {text, at, elementEndedAt} = scanning;
  const glyph = text[at];
  if (glyph === '`') return some(opened.template(scanning));
  if (glyph === '/' && canStart.regularExpression(text, codeEndBefore(scanning, at))) {
    return some(scanProgress.movedTo(scanning, endOf.regularExpression(text, at)));
  }
  return '"\''.includes(glyph) && at !== elementEndedAt && canStart.value(text, at)
    ? some(scanProgress.recorded(scanning, at, endOf.quotation(text, at), 'string'))
    : nothing();
};

const intoElement = (scanning: ScanProgress): Maybe<ScanProgress> =>
  canStart.element(scanning.text, scanning.at) ? some(opened.element(scanning)) : nothing();

const outOfBraces = (scanning: ScanProgress): ScanProgress => {
  const {at} = scanning;
  const around = scanProgress.exited(scanning);
  return scanProgress.movedTo(unions.someCaseOf(scanProgress.innermost(around), {
    template: (template): ScanProgress => scanProgress.withInnermost(around, {...template, from: at})
  }).orElse(around), at + 1);
};

const pastGlyph = (scanning: ScanProgress, code: CodeState): ScanProgress => {
  const glyph = scanning.text[scanning.at];
  if (glyph === '}' && code.braces === 0 && code.closesOnBrace) return outOfBraces(scanning);
  const braces = code.braces + (glyph === '{' ? 1 : 0) - (glyph === '}' ? 1 : 0);
  return scanProgress.pastCode(scanProgress.withInnermost(scanning, {...code, braces}));
};

const step = (scanning: ScanProgress, code: CodeState): ScanProgress => pastComment(scanning)
  .or(() => pastLiteral(scanning))
  .or(() => intoElement(scanning))
  .either(next => next, () => pastGlyph(scanning, code));

export const codeScan = {step};

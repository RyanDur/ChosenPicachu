import {unions} from '@components/unions';
import {scanProgress, ScanProgress, TagState} from './scanProgress';
import {endOf} from './endOf';
import {opened} from './opened';

const elementsLeftOpen = {'>': 1, '/>': 0};

type TagEnd = keyof typeof elementsLeftOpen;

const outOfTag = (scanning: ScanProgress, added: number): ScanProgress => {
  const around = scanProgress.exited(scanning);
  return unions.someCaseOf(scanProgress.innermost(around), {
    text: (markupText): ScanProgress => {
      const openElements = markupText.openElements + added;
      return openElements <= 0
        ? scanProgress.exited(around)
        : scanProgress.withInnermost(around, {...markupText, openElements});
    }
  }).orElse(around);
};

const pastEnd = (scanning: ScanProgress, {closing}: TagState, end: TagEnd): ScanProgress => {
  const elementEndedAt = scanning.at + end.length;
  const outside = outOfTag(scanning, closing ? -1 : elementsLeftOpen[end]);
  return scanProgress.movedTo({...outside, elementEndedAt}, elementEndedAt);
};

const pastName = (scanning: ScanProgress): ScanProgress => {
  const {text, at} = scanning;
  const nameEnd = endOf.name(text, at);
  return nameEnd > at && text[nameEnd] === '='
    ? scanProgress.recorded(scanning, at, nameEnd, 'attribute')
    : scanProgress.movedTo(scanning, Math.max(nameEnd, at + 1));
};

const step = (scanning: ScanProgress, tag: TagState): ScanProgress => {
  const {text, at} = scanning;
  const glyph = text[at];
  if (glyph === '>') return pastEnd(scanning, tag, '>');
  if (text.startsWith('/>', at)) return pastEnd(scanning, tag, '/>');
  if ('"\''.includes(glyph)) return scanProgress.recorded(scanning, at, endOf.closer(text, at + 1, glyph), 'string');
  if (glyph === '<') return scanProgress.movedTo(scanning, endOf.typeArguments(text, at));
  return glyph === '{' ? opened.braces(scanning, at) : pastName(scanning);
};

export const tagScan = {step};

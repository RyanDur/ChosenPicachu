import {scanProgress, ScanProgress} from './scanProgress';
import {endOf} from './endOf';

const braces = (scanning: ScanProgress, at: number): ScanProgress =>
  scanProgress.movedTo(scanProgress.entered(scanning, {type: 'code', closesOnBrace: true, braces: 0}), at + 1);

const template = (scanning: ScanProgress): ScanProgress =>
  scanProgress.movedTo(scanProgress.entered(scanning, {type: 'template', from: scanning.at}), scanning.at + 1);

const tag = (scanning: ScanProgress): ScanProgress => {
  const {text, at} = scanning;
  const closing = text[at + 1] === '/';
  const inTag = scanProgress.entered(scanning, {type: 'tag', closing});
  const nameStart = at + (closing ? 2 : 1);
  const nameEnd = endOf.name(text, nameStart);
  return nameEnd === nameStart
    ? scanProgress.movedTo(inTag, nameStart)
    : scanProgress.recorded(inTag, nameStart, nameEnd, 'tag');
};

const element = (scanning: ScanProgress): ScanProgress =>
  tag(scanProgress.entered(scanning, {type: 'text', openElements: 0}));

export const opened = {braces, template, tag, element};

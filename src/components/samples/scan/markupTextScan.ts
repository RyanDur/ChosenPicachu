import {scanProgress, ScanProgress} from './scanProgress';
import {canStart} from './canStart';
import {endOf} from './endOf';
import {opened} from './opened';

const pastGlyph = (scanning: ScanProgress): ScanProgress => {
  const {text, at} = scanning;
  if (text[at] === '{') return opened.braces(scanning, at);
  return canStart.tag(text, at) ? opened.tag(scanning) : scanProgress.movedTo(scanning, at + 1);
};

const step = (scanning: ScanProgress): ScanProgress => endOf.comment(scanning.text, scanning.at, '<!--', '-->')
  .either(end => scanProgress.recorded(scanning, scanning.at, end, 'comment'), () => pastGlyph(scanning));

export const markupTextScan = {step};

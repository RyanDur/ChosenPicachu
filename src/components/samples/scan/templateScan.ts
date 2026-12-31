import {scanProgress, ScanProgress, TemplateLiteralState} from './scanProgress';
import {opened} from './opened';

const step = (scanning: ScanProgress, {from}: TemplateLiteralState): ScanProgress => {
  const {text, at} = scanning;
  if (text[at] === '\\') return scanProgress.movedTo(scanning, at + 2);
  if (text[at] === '`') return scanProgress.recorded(scanProgress.exited(scanning), from, at + 1, 'string');
  if (text.startsWith('${', at)) return opened.braces(scanProgress.withRun(scanning, from, at + 2, 'string'), at + 1);
  return scanProgress.movedTo(scanning, at + 1);
};

const cutShort = (scanning: ScanProgress, {from}: TemplateLiteralState): ScanProgress => {
  const {length} = scanning.text;
  return from < length ? scanProgress.withRun(scanning, from, length, 'string') : scanning;
};

export const templateScan = {step, cutShort};

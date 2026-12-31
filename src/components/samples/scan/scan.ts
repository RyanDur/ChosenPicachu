import {unions} from '@components/unions';
import {Run, scanProgress, ScanProgress, ScanState} from './scanProgress';
import {codeScan} from './codeScan';
import {markupTextScan} from './markupTextScan';
import {tagScan} from './tagScan';
import {templateScan} from './templateScan';

type ScanResult = {
  readonly runs: readonly Run[];
  readonly isCode: readonly boolean[];
};

const step = (scanning: ScanProgress): ScanProgress => unions.caseOf(scanProgress.innermost(scanning), {
  code: (code): ScanProgress => codeScan.step(scanning, code),
  tag: (tag): ScanProgress => tagScan.step(scanning, tag),
  template: (template): ScanProgress => templateScan.step(scanning, template),
  text: (): ScanProgress => markupTextScan.step(scanning)
});

const from = (text: string, first: ScanState): ScanResult => {
  const scanned = text.split('').reduce<ScanProgress>((scanning, _glyph, at) =>
    at === scanning.at ? step(scanning) : scanning, scanProgress.from(text, first));
  const {runs} = unions.someCaseOf(scanProgress.innermost(scanned), {
    template: (template): ScanProgress => templateScan.cutShort(scanned, template)
  }).orElse(scanned);
  return {runs, isCode: scanProgress.isCode(scanned)};
};

type Scan = {
  typeScript: (text: string) => ScanResult;
  markup: (text: string) => ScanResult;
};

export const scan: Scan = {
  typeScript: text => from(text, {type: 'code', closesOnBrace: false, braces: 0}),
  markup: text => from(text, {type: 'text', openElements: Number.POSITIVE_INFINITY})
};

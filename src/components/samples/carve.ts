import {has} from '@ryandur/sand';
import {Line, Sample} from './sample';
import {lines} from './lines';
import {statement} from './statement';

const lineAt = (source: string, offset: number): number => source.slice(0, offset).split('\n').length;

const dedented = (lines: string[], from: Sample, firstLine: number): Line[] => {
  const commonIndent = Math.min(...lines
    .filter(line => has(line.trim()))
    .map(line => line.length - line.trimStart().length));
  return lines.map((line, at) => ({text: line.slice(commonIndent), from: {file: from, line: firstLine + at, kind: 'linked'}}));
};

const unit = (sample: Sample, anchor: string): Line[] => {
  const source = sample.text;
  const found = source.indexOf(anchor);
  if (found < 0) {
    throw new Error(`no unit anchored at "${anchor}"`);
  }
  const start = source.lastIndexOf('\n', found) + 1;
  const close = source.indexOf('\n', statement.endFrom(source, found));
  return dedented(source.slice(start, close < 0 ? source.length : close).split('\n'), sample, lineAt(source, start));
};

const between = (sample: Sample, from: string, to: string): Line[] => {
  const source = sample.text;
  const first = source.indexOf(from);
  if (first < 0) {
    throw new Error(`no carve opens at "${from}"`);
  }
  const last = source.indexOf(to, first);
  if (last < 0) {
    throw new Error(`no carve closes at "${to}"`);
  }
  const start = source.lastIndexOf('\n', first) + 1;
  const close = source.indexOf('\n', last);
  const lines = source.slice(start, close < 0 ? source.length : close).split('\n');
  if (lines.length === 1 && statement.isHalf(lines[0])) {
    throw new Error(`the one line at "${from}" is half a statement; carve its whole statement`);
  }
  return dedented(lines, sample, lineAt(source, start));
};

const trimmedAt = (carved: Line[], at: number, pattern: RegExp): Line[] =>
  carved.map((line, place) => place === at ? {...line, text: line.text.replace(pattern, '')} : line);

const markup = (sample: Sample, from: string, to: string): Line[] => {
  const carved = trimmedAt(between(sample, from, to), 0, /^return /);
  return trimmedAt(carved, carved.length - 1, /;$/);
};

const withoutImports = (sample: Sample): Line[] => {
  const lines = sample.text.split('\n');
  const lastImport = lines.reduce((found, line, at) => line.startsWith('import ') ? at : found, -1);
  const belowImports = lines.slice(lastImport + 1);
  const written = (line: string): boolean => has(line.trim());
  const firstWritten = belowImports.findIndex(written);
  const leading = firstWritten < 0 ? belowImports.length : firstWritten;
  const lastWritten = belowImports.reduce((found, line, at) => written(line) ? at : found, -1);
  return dedented(belowImports.slice(leading, lastWritten + 1), sample, lastImport + 2 + leading);
};

const asideIn = ({text}: Line, note: string): Line =>
  lines.aside(text.slice(0, text.length - text.trimStart().length) + note);

const elided = (carved: Line[], from: string, until: string, note: string): Line[] => {
  const first = lines.indexOfAnchor(carved, from);
  const last = carved.findIndex(({text}, at) => at > first && text.includes(until));
  if (last < 0) {
    throw new Error(`no elided run closes before "${until}"`);
  }
  return [...carved.slice(0, first), asideIn(carved[first], note), ...carved.slice(last)];
};

const elidedFrom = (carved: Line[], from: string, note: string): Line[] => {
  const first = lines.indexOfAnchor(carved, from);
  return [...carved.slice(0, first), asideIn(carved[first], note)];
};

const notedAfter = (carved: Line[], after: string, note: string): Line[] => {
  const kept = lines.indexOfAnchor(carved, after);
  return [...carved.slice(0, kept + 1), asideIn(carved[kept], note), ...carved.slice(kept + 1)];
};

type Carve = {
  unit: (sample: Sample, anchor: string) => Line[];
  between: (sample: Sample, from: string, to: string) => Line[];
  markup: (sample: Sample, from: string, to: string) => Line[];
  withoutImports: (sample: Sample) => Line[];
  elided: (carved: Line[], from: string, until: string, note: string) => Line[];
  elidedFrom: (carved: Line[], from: string, note: string) => Line[];
  notedAfter: (carved: Line[], after: string, note: string) => Line[];
};

export const carve: Carve = {unit, between, markup, withoutImports, elided, elidedFrom, notedAfter};

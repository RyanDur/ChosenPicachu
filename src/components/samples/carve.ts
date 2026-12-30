import {Maybe, empty, has, maybe, not, nothing, some} from '@ryandur/sand';
import {Line, Sample} from './sample';
import {lines} from './lines';

type Closer = '}' | ')' | ']';

const openers: Record<string, Closer> = {'{': '}', '(': ')', '[': ']'};

const lineAt = (source: string, offset: number): number => source.slice(0, offset).split('\n').length;

const dedented = (lines: string[], from: Sample, firstLine: number): Line[] => {
  const commonIndent = Math.min(...lines
    .filter(line => has(line.trim()))
    .map(line => line.length - line.trimStart().length));
  return lines.map((line, at) => ({text: line.slice(commonIndent), from: {file: from, line: firstLine + at, kind: 'linked'}}));
};

const closesTheUnit = (source: string, at: number, closer: Exclude<Closer, ']'>): boolean =>
  maybe(source.slice(at + 1).match(/\S/)).map(([ahead]) => {
    if ('.&'.includes(ahead)) {
      return closer !== ')';
    }
    if (ahead === ':') {
      return closer === '}' && /^:\S/.test(source.slice(at + 1).trimStart());
    }
    return not('=:{>~+[|'.includes(ahead));
  }).orElse(true);

const opensABlock = (line: string, pending: readonly Closer[]): boolean =>
  pending.length === 1 && pending[0] === '}' && line.trimEnd().endsWith('{');

const stacked = (pending: readonly Closer[], glyph: string): Maybe<readonly Closer[]> => {
  if (glyph in openers) return some([...pending, openers[glyph]]);
  if (not('})]'.includes(glyph))) return some(pending);
  return pending[pending.length - 1] === glyph ? some(pending.slice(0, -1)) : nothing();
};

const isHalfStatement = (line: string): boolean => line.split('')
  .reduce<Maybe<readonly Closer[]>>((pending, glyph) => pending.mBind(open => stacked(open, glyph)), some([]))
  .either(pending => has(pending) && not(opensABlock(line, pending)), () => true);

type Walk = {readonly pending: readonly Closer[]; readonly end: Maybe<number>};

const walkedTo = (source: string, walk: Walk, glyph: string, at: number): Walk => {
  if (glyph === ';' && empty(walk.pending)) return {...walk, end: some(at)};
  if (glyph in openers) return {...walk, pending: [...walk.pending, openers[glyph]]};
  const closer = walk.pending[walk.pending.length - 1];
  if (glyph !== closer) return walk;
  const pending = walk.pending.slice(0, -1);
  return {pending, end: empty(pending) && closer !== ']' && closesTheUnit(source, at, closer) ? some(at) : nothing()};
};

const unit = (sample: Sample, anchor: string): Line[] => {
  const source = sample.text;
  const found = source.indexOf(anchor);
  if (found < 0) {
    throw new Error(`no unit anchored at "${anchor}"`);
  }
  const start = source.lastIndexOf('\n', found) + 1;
  const stepped = (walk: Walk, glyph: string, offset: number): Walk =>
    walk.end.either(() => walk, () => walkedTo(source, walk, glyph, found + offset));
  const at = source.slice(found).split('')
    .reduce<Walk>(stepped, {pending: [], end: nothing()}).end.orElse(source.length);
  const close = source.indexOf('\n', at);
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
  if (lines.length === 1 && isHalfStatement(lines[0])) {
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
  const first = lines.indexOfLineHolding(carved, from);
  const last = carved.findIndex(({text}, at) => at > first && text.includes(until));
  if (last < 0) {
    throw new Error(`no elided run closes before "${until}"`);
  }
  return [...carved.slice(0, first), asideIn(carved[first], note), ...carved.slice(last)];
};

const elidedFrom = (carved: Line[], from: string, note: string): Line[] => {
  const first = lines.indexOfLineHolding(carved, from);
  return [...carved.slice(0, first), asideIn(carved[first], note)];
};

const notedAfter = (carved: Line[], after: string, note: string): Line[] => {
  const kept = lines.indexOfLineHolding(carved, after);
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

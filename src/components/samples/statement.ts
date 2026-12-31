import {Maybe, empty, has, maybe, not, nothing, some} from '@ryandur/sand';

type Closer = '}' | ')' | ']';

const openers: Record<string, Closer> = {'{': '}', '(': ')', '[': ']'};

const closesUnit = (source: string, at: number, closer: Exclude<Closer, ']'>): boolean =>
  maybe(source.slice(at + 1).match(/\S/)).map(([ahead]) => {
    if ('.&'.includes(ahead)) {
      return closer !== ')';
    }
    if (ahead === ':') {
      return closer === '}' && /^:\S/.test(source.slice(at + 1).trimStart());
    }
    return not('=:{>~+[|'.includes(ahead));
  }).orElse(true);

const opensBlock = (line: string, pending: readonly Closer[]): boolean =>
  pending.length === 1 && pending[0] === '}' && line.trimEnd().endsWith('{');

const stacked = (pending: readonly Closer[], glyph: string): Maybe<readonly Closer[]> => {
  if (glyph in openers) return some([...pending, openers[glyph]]);
  if (not('})]'.includes(glyph))) return some(pending);
  return pending[pending.length - 1] === glyph ? some(pending.slice(0, -1)) : nothing();
};

const isHalf = (line: string): boolean => line.split('')
  .reduce<Maybe<readonly Closer[]>>((pending, glyph) => pending.mBind(open => stacked(open, glyph)), some([]))
  .either(pending => has(pending) && not(opensBlock(line, pending)), () => true);

type Walk = {readonly pending: readonly Closer[]; readonly end: Maybe<number>};

const walkedTo = (source: string, walk: Walk, glyph: string, at: number): Walk => {
  if (glyph === ';' && empty(walk.pending)) return {...walk, end: some(at)};
  if (glyph in openers) return {...walk, pending: [...walk.pending, openers[glyph]]};
  const closer = walk.pending[walk.pending.length - 1];
  if (glyph !== closer) return walk;
  const pending = walk.pending.slice(0, -1);
  return {pending, end: empty(pending) && closer !== ']' && closesUnit(source, at, closer) ? some(at) : nothing()};
};

const endFrom = (source: string, start: number): number => {
  const stepped = (walk: Walk, glyph: string, offset: number): Walk =>
    walk.end.either(() => walk, () => walkedTo(source, walk, glyph, start + offset));
  return source.slice(start).split('')
    .reduce<Walk>(stepped, {pending: [], end: nothing()}).end.orElse(source.length);
};

export const statement = {endFrom, isHalf};

import {maybe, Maybe, nothing, some} from '@ryandur/sand';

const lengthMatching = (pattern: RegExp, text: string): number =>
  maybe(pattern.exec(text)).map(([found]) => found.length).orElse(0);

const closer = (text: string, from: number, closing: string): number => {
  const found = text.indexOf(closing, from);
  return found === -1 ? text.length : found + closing.length;
};

const line = (text: string, from: number): number => {
  const found = text.indexOf('\n', from);
  return found === -1 ? text.length : found;
};

const jsxComment = (text: string, from: number): Maybe<number> => text.startsWith('{/*', from)
  ? maybe(closer(text, from + 3, '*/'), end => text[end] === '}').map(end => end + 1)
  : nothing();

const comment = (text: string, from: number, opening: string, closing: string): Maybe<number> => jsxComment(text, from)
  .or(() => text.startsWith(opening, from) ? some(closer(text, from + opening.length, closing)) : nothing());

const quotation = (text: string, from: number): number => {
  const quote = text[from];
  const at = from + 1 + lengthMatching(new RegExp(String.raw`^(?:\\[\s\S]?|[^\\\n${quote}])*`), text.slice(from + 1));
  return text[at] === quote ? at + 1 : Math.min(at, text.length);
};

const regularExpressionBody = /^(?:\\[^\n]?|\[(?:\\[^\n]?|[^\]\\\n])*]?|[^\\\n/[])*/;

const regularExpression = (text: string, from: number): number => {
  const at = from + 1 + lengthMatching(regularExpressionBody, text.slice(from + 1));
  return text[at] === '/' ? at + 1 : at;
};

const name = (text: string, from: number): number =>
  from + lengthMatching(/^[A-Za-z_$][\w$.:-]*/, text.slice(from));

type Nesting = {readonly depth: number; readonly end: Maybe<number>};

const depthChange = (text: string, at: number): number => {
  if (text[at] === '<') return 1;
  return text[at] === '>' && text[at - 1] !== '=' ? -1 : 0;
};

const nestedTo = (text: string, from: number) => (nesting: Nesting, _glyph: string, offset: number): Nesting =>
  nesting.end.either(() => nesting, () => {
    const at = from + offset;
    const depth = nesting.depth + depthChange(text, at);
    return {depth, end: depth > 0 ? nothing() : some(at + 1)};
  });

const typeArguments = (text: string, from: number): number => text.slice(from).split('')
  .reduce<Nesting>(nestedTo(text, from), {depth: 0, end: nothing()})
  .end.orElse(text.length);

export const endOf = {closer, line, comment, quotation, regularExpression, name, typeArguments};

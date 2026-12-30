import {has, not} from '@ryandur/sand';
import {scan} from './typeScriptScan';
import {typeScriptWords} from './typeScriptWords';

export type Kind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'tag' | 'attribute' | 'type' | 'call';

export type Token = {
  text: string;
  kind: Kind;
};

type TokenMatch = {
  start: number;
  length: number;
  kind: Kind;
};

type TokenPattern = {pattern: RegExp; kind: Kind};

const matchesOf = (text: string, tokenPatterns: ReadonlyArray<TokenPattern>, taken: readonly TokenMatch[],
  allowed: (start: number, end: number) => boolean): readonly TokenMatch[] =>
  tokenPatterns.reduce<readonly TokenMatch[]>((found, {pattern, kind}) => [...text.matchAll(pattern)]
    .reduce<readonly TokenMatch[]>((kept, match) => {
      const start = match.index;
      const {length} = match[0];
      const overlaps = kept.some(other => start < other.start + other.length && other.start < start + length);
      return not(overlaps) && has(match[0]) && allowed(start, start + length) ? [...kept, {start, length, kind}] : kept;
    }, found), taken);

const plain = (text: string): readonly Token[] => has(text) ? [{text, kind: 'plain'}] : [];

const tokensFrom = (text: string, found: readonly TokenMatch[]): readonly Token[] => {
  const ordered = [...found].sort((left, right) => left.start - right.start);
  const endBefore = (at: number): number => at === 0 ? 0 : ordered[at - 1].start + ordered[at - 1].length;
  return [
    ...ordered.flatMap(({start, length, kind}, at) =>
      [...plain(text.slice(endBefore(at), start)), {text: text.slice(start, start + length), kind}]),
    ...plain(text.slice(endBefore(ordered.length)))
  ];
};

const tokensMatching = (line: string, tokenPatterns: ReadonlyArray<TokenPattern>): readonly Token[] =>
  tokensFrom(line, matchesOf(line, tokenPatterns, [], () => true));

const keywords = typeScriptWords.colored.join('|');

const typeScriptPatterns: ReadonlyArray<TokenPattern> = [
  {pattern: new RegExp(`(?<![\\w$])(?<!(?:^|[^.])\\.)(?!(?<=[{,][ \\t]*)(?:${keywords})[ \\t]*:)(?:${keywords})\\b`, 'g'),
    kind: 'keyword'},
  {pattern: /(?<=:[ \t]*)(?:readonly\s+)?[A-Z]\w*(?=[[<,;)=\s|]|$)/g, kind: 'type'},
  {pattern: /(?<=\b(?:type|extends|new)[ \t]+)[A-Z]\w*/g, kind: 'type'},
  {pattern: /(?<=<)[A-Z]\w*(?=[,>])|(?<=, )[A-Z]\w*(?=>)/g, kind: 'type'},
  {pattern: /\b[a-zA-Z_$][\w$]*(?=\()/g, kind: 'call'},
  {pattern: /\b\d+(?:\.\d+)?\b/g, kind: 'number'}
];

const typeScript = (text: string): readonly Token[] => {
  const {runs, isCode} = scan.typeScript(text);
  return tokensFrom(text, matchesOf(text, typeScriptPatterns, runs,
    (start, end) => isCode.slice(start, end).every(Boolean)));
};

const css: ReadonlyArray<TokenPattern> = [
  {pattern: /\/\*.*?\*\//g, kind: 'comment'},
  {pattern: /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, kind: 'string'},
  {pattern: /@[\w-]+/g, kind: 'keyword'},
  {pattern: /^[ \t]*[^:;{}@][^:;{}]*(?=\s*\{)/g, kind: 'tag'},
  {pattern: /^[ \t]*[.&][^:;{}]*,$/g, kind: 'tag'},
  {pattern: /(?<![\w-])-?\d+(?:\.\d+)?[a-z%]*/g, kind: 'number'},
  {pattern: /(?<=^[ \t]*)[a-z-]+(?=\s*:)/gm, kind: 'attribute'},
  {pattern: /[a-z-]+(?=\()/g, kind: 'call'}
];

const markup = (text: string): readonly Token[] => {
  const {runs} = scan.markup(text);
  return tokensFrom(text, matchesOf(text, [{pattern: /\b\d+(?:\.\d+)?\b/g, kind: 'number'}], runs, () => true));
};

const linesOf = (tokens: readonly Token[]): readonly (readonly Token[])[] => {
  const pieces = tokens.flatMap(({text, kind}) =>
    text.split('\n').map((piece, at) => ({token: {text: piece, kind}, opensALine: at > 0})));
  const edges = [0, ...pieces.flatMap(({opensALine}, at) => opensALine ? [at] : []), pieces.length];
  return edges.slice(0, -1).map((from, line) =>
    pieces.slice(from, edges[line + 1]).map(({token}) => token).filter(({text}) => has(text)));
};

const wholeSample = (grammar: (text: string) => readonly Token[]) =>
  (lines: readonly string[]): readonly (readonly Token[])[] => linesOf(grammar(lines.join('\n')));

const grammars = {
  TS: wholeSample(typeScript),
  CSS: (lines: readonly string[]) => lines.map(line => tokensMatching(line, css)),
  HTML: wholeSample(markup)
};

export type Label = keyof typeof grammars;

type Highlight = {
  tokensOf: (label: Label, lines: readonly string[]) => readonly (readonly Token[])[];
};

export const highlight: Highlight = {
  tokensOf: (label, lines) => grammars[label](lines)
};

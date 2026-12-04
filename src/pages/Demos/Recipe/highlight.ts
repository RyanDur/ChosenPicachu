import {has, not} from '@ryandur/sand';
import {scan} from './type-script-scan';
import {typeScriptWords} from './type-script-words';

export type Kind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'tag' | 'attribute' | 'type' | 'call';

export type Token = {
  text: string;
  kind: Kind;
};

type Found = {
  start: number;
  length: number;
  kind: Kind;
};

type TokenPattern = {pattern: RegExp; kind: Kind};

const matchesOf = (text: string, tokenPatterns: ReadonlyArray<TokenPattern>, taken: readonly Found[],
  allowed: (start: number, end: number) => boolean): readonly Found[] =>
  tokenPatterns.reduce<readonly Found[]>((found, {pattern, kind}) => [...text.matchAll(pattern)]
    .reduce<readonly Found[]>((kept, match) => {
      const start = match.index;
      const {length} = match[0];
      const overlaps = kept.some(other => start < other.start + other.length && other.start < start + length);
      return not(overlaps) && has(match[0]) && allowed(start, start + length) ? [...kept, {start, length, kind}] : kept;
    }, found), taken);

const plain = (text: string): readonly Token[] => has(text) ? [{text, kind: 'plain'}] : [];

type Laid = {readonly tokens: readonly Token[]; readonly at: number};

const tokensFrom = (text: string, found: readonly Found[]): readonly Token[] => {
  const {tokens, at} = [...found].sort((left, right) => left.start - right.start)
    .reduce<Laid>((laid, {start, length, kind}) => ({
      tokens: [...laid.tokens, ...plain(text.slice(laid.at, start)), {text: text.slice(start, start + length), kind}],
      at: start + length
    }), {tokens: [], at: 0});
  return [...tokens, ...plain(text.slice(at))];
};

const tokensMatching = (line: string, tokenPatterns: ReadonlyArray<TokenPattern>): readonly Token[] =>
  tokensFrom(line, matchesOf(line, tokenPatterns, [], () => true));

const typeScriptPatterns: ReadonlyArray<TokenPattern> = [
  {pattern: new RegExp(`\\b(?:${typeScriptWords.colored.join('|')})\\b`, 'g'), kind: 'keyword'},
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

const addedTo = (lines: readonly (readonly Token[])[], token: Token): readonly (readonly Token[])[] =>
  [...lines.slice(0, -1), [...lines[lines.length - 1], token]];

const linesOf = (tokens: readonly Token[]): readonly (readonly Token[])[] =>
  tokens.reduce<readonly (readonly Token[])[]>((lines, {text, kind}) => text.split('\n')
    .reduce((built, piece, at) => {
      const opened = at > 0 ? [...built, []] : built;
      return has(piece) ? addedTo(opened, {text: piece, kind}) : opened;
    }, lines), [[]]);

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

import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {typeScriptWords} from './typeScriptWords';

export type Run = {
  start: number;
  length: number;
  kind: 'string' | 'comment' | 'tag' | 'attribute';
};

export type ScanResult = {
  runs: Run[];
  isCode: boolean[];
};

type CodeState = {type: 'code'; closesOnBrace: boolean; braces: number};
type TagState = {type: 'tag'; closing: boolean};
type MarkupTextState = {type: 'text'; openElements: number};
type TemplateLiteralState = {type: 'template'; from: number};
type ScanState = CodeState | TagState | MarkupTextState | TemplateLiteralState;

const valueCanStart = new RegExp(String.raw`(?:^|[([{=,:;?!&|+\-*/%<>~]|\.\.\.|(?<![.$\w])(?:${typeScriptWords.beforeValue.join('|')}))\s*$`);
const valueEnded = /(?:\+\+|--|[\w)\]]!)\s*$/;
const elementCanStart = /(?:^|\s|[>([{}=,:;?!&|+\-*/%])$/;
const elementPattern = /^<[A-Za-z][\w.:-]*(?:\s+[A-Za-z][\w-]*=|\s*\/>)/;
const typeParameters = /^<(?:(?:const|in|out)\s+)?(?:[A-Za-z_$][\w$]*(?:\s+extends\b|\s*,|\s*=)|[A-Z][\w$]*>\s*\()/;

const regularExpressionCanStart = (before: string): boolean =>
  valueCanStart.test(before) && not(valueEnded.test(before));

const lengthMatching = (pattern: RegExp, text: string): number =>
  maybe(pattern.exec(text)).map(([found]) => found.length).orElse(0);

const endOfQuoted = (text: string, from: number, quote: string): number => {
  const at = from + 1 + lengthMatching(new RegExp(String.raw`^(?:\\[\s\S]?|[^\\\n${quote}])*`), text.slice(from + 1));
  return text[at] === quote ? at + 1 : Math.min(at, text.length);
};

const endOf = (text: string, from: number, closer: string): number => {
  const found = text.indexOf(closer, from);
  return found === -1 ? text.length : found + closer.length;
};

const endOfLine = (text: string, from: number): number => {
  const found = text.indexOf('\n', from);
  return found === -1 ? text.length : found;
};

type Nesting = {readonly depth: number; readonly end: Maybe<number>};

const nestedTo = (text: string, from: number) => (nesting: Nesting, glyph: string, offset: number): Nesting =>
  nesting.end.either(() => nesting, () => {
    const at = from + offset;
    const depth = nesting.depth + (glyph === '<' ? 1 : 0) - (glyph === '>' && text[at - 1] !== '=' ? 1 : 0);
    return {depth, end: depth > 0 ? nothing() : some(at + 1)};
  });

const endOfTypeArguments = (text: string, from: number): number => text.slice(from).split('')
  .reduce<Nesting>(nestedTo(text, from), {depth: 0, end: nothing()})
  .end.orElse(text.length);

const regularExpressionBody = /^(?:\\[^\n]?|\[(?:\\[^\n]?|[^\]\\\n])*]?|[^\\\n/[])*/;

const endOfRegularExpression = (text: string, from: number): number => {
  const at = from + 1 + lengthMatching(regularExpressionBody, text.slice(from + 1));
  return text[at] === '/' ? at + 1 : at;
};

const startOfLine = (text: string, at: number): number => text.lastIndexOf('\n', at - 1) + 1;

const isJsxComment = (text: string, at: number): boolean =>
  text.startsWith('{/*', at) && text[endOf(text, at + 3, '*/')] === '}';

const nameAt = (line: string, from: number): number =>
  maybe(/^[A-Za-z_$][\w$.:-]*/.exec(line.slice(from))).map(([name]) => name.length).orElse(0);

type Stretch = {readonly start: number; readonly end: number};

type ScanProgress = {
  readonly at: number;
  readonly stack: readonly ScanState[];
  readonly runs: readonly Run[];
  readonly code: readonly Stretch[];
  readonly stretch: Stretch;
  readonly lineComments: ReadonlyMap<number, number>;
  readonly elementEndedAt: number;
};

const positionsIn = ({start, end}: Stretch): number[] =>
  Array.from({length: end - start}, (_, offset) => start + offset);

const scanFrom = (text: string, first: ScanState): ScanResult => {
  const innermost = ({stack}: ScanProgress): ScanState => stack[stack.length - 1];
  const pushed = (scanning: ScanProgress, frame: ScanState): ScanProgress =>
    ({...scanning, stack: [...scanning.stack, frame]});
  const popped = (scanning: ScanProgress): ScanProgress => ({...scanning, stack: scanning.stack.slice(0, -1)});
  const withInnermost = (scanning: ScanProgress, frame: ScanState): ScanProgress =>
    ({...scanning, stack: [...scanning.stack.slice(0, -1), frame]});
  const movedTo = (scanning: ScanProgress, at: number): ScanProgress => ({...scanning, at});
  const withRun = (scanning: ScanProgress, start: number, end: number, kind: Run['kind']): ScanProgress =>
    ({...scanning, runs: [...scanning.runs, {start, length: end - start, kind}]});
  const recorded = (scanning: ScanProgress, start: number, end: number, kind: Run['kind']): ScanProgress =>
    movedTo(withRun(scanning, start, end, kind), end);
  const codeAt = (scanning: ScanProgress, at: number): ScanProgress => scanning.stretch.end === at
    ? {...scanning, stretch: {...scanning.stretch, end: at + 1}}
    : {...scanning, code: [...scanning.code, scanning.stretch], stretch: {start: at, end: at + 1}};

  const codeEndsBefore = (lineComments: ReadonlyMap<number, number>, at: number): number => {
    const trimmed = text.slice(0, at).trimEnd().length;
    const walkedBack = Array.from({length: at - trimmed + 1}, (_, back) => at - back);
    return maybe(walkedBack.find(place => lineComments.has(place))).mBind(place => maybe(lineComments.get(place)))
      .either(start => codeEndsBefore(lineComments, start), () => trimmed);
  };
  const codeBefore = (lineComments: ReadonlyMap<number, number>, at: number): string => {
    const from = codeEndsBefore(lineComments, at);
    return text.slice(startOfLine(text, from), from);
  };

  const openTag = (scanning: ScanProgress, at: number): ScanProgress => {
    const closing = text[at + 1] === '/';
    const tagScan = pushed(scanning, {type: 'tag', closing});
    const nameStart = at + (closing ? 2 : 1);
    const length = nameAt(text, nameStart);
    return length === 0 ? movedTo(tagScan, nameStart) : recorded(tagScan, nameStart, nameStart + length, 'tag');
  };
  const closeTag = (scanning: ScanProgress, closing: boolean, selfClosing: boolean): ScanProgress => {
    const scanAfterTag = popped(scanning);
    const around = innermost(scanAfterTag);
    if (around.type !== 'text') return scanAfterTag;
    const openElements = around.openElements + (closing ? -1 : selfClosing ? 0 : 1);
    const counted = withInnermost(scanAfterTag, {...around, openElements});
    return openElements <= 0 ? popped(counted) : counted;
  };
  const enterBraces = (scanning: ScanProgress, at: number): ScanProgress =>
    movedTo(pushed(scanning, {type: 'code', closesOnBrace: true, braces: 0}), at + 1);
  const leaveBraces = (scanning: ScanProgress, at: number): ScanProgress => {
    const scanAfterBraces = popped(scanning);
    const around = innermost(scanAfterBraces);
    const resumed = around.type === 'template'
      ? withInnermost(scanAfterBraces, {...around, from: at})
      : scanAfterBraces;
    return movedTo(resumed, at + 1);
  };
  const opensAnElement = (at: number, before: string): boolean => /[A-Za-z/>]/.test(text[at + 1] ?? '')
    && (text[at + 1] === '/' || elementPattern.test(text.slice(at))
      || (elementCanStart.test(before) && not(typeParameters.test(text.slice(at)))));

  const inCode = (scanning: ScanProgress, frame: CodeState): ScanProgress => {
    const {at} = scanning;
    const here = text[at];
    const before = text.slice(startOfLine(text, at), at);
    if (isJsxComment(text, at)) return recorded(scanning, at, endOf(text, at + 3, '*/}'), 'comment');
    if (text.startsWith('//', at)) {
      const end = endOfLine(text, at);
      return recorded({...scanning, lineComments: new Map([...scanning.lineComments, [end, at]])}, at, end, 'comment');
    }
    if (text.startsWith('/*', at)) return recorded(scanning, at, endOf(text, at + 2, '*/'), 'comment');
    if (here === '/' && regularExpressionCanStart(codeBefore(scanning.lineComments, at))) {
      return movedTo(scanning, endOfRegularExpression(text, at));
    }
    if (here === '`') return movedTo(pushed(scanning, {type: 'template', from: at}), at + 1);
    if ((here === '"' || here === '\'') && at !== scanning.elementEndedAt && valueCanStart.test(before)) {
      return recorded(scanning, at, endOfQuoted(text, at, here), 'string');
    }
    if (here === '<' && opensAnElement(at, before)) {
      return openTag(pushed(scanning, {type: 'text', openElements: 0}), at);
    }
    if (here === '}' && frame.braces === 0 && frame.closesOnBrace) return leaveBraces(scanning, at);
    const braces = frame.braces + (here === '{' ? 1 : 0) - (here === '}' ? 1 : 0);
    return movedTo(codeAt(withInnermost(scanning, {...frame, braces}), at), at + 1);
  };

  const inTemplate = (scanning: ScanProgress, frame: TemplateLiteralState): ScanProgress => {
    const {at} = scanning;
    if (text[at] === '\\') return movedTo(scanning, at + 2);
    if (text[at] === '`') return recorded(popped(scanning), frame.from, at + 1, 'string');
    if (text.startsWith('${', at)) return enterBraces(withRun(scanning, frame.from, at + 2, 'string'), at + 1);
    return movedTo(scanning, at + 1);
  };

  const inTag = (scanning: ScanProgress, frame: TagState): ScanProgress => {
    const {at} = scanning;
    const here = text[at];
    const length = nameAt(text, at);
    if (here === '>' || text.startsWith('/>', at)) {
      const selfClosing = here === '/';
      const ended = at + (selfClosing ? 2 : 1);
      return movedTo({...closeTag(scanning, frame.closing, selfClosing), elementEndedAt: ended}, ended);
    }
    if (here === '"' || here === '\'') return recorded(scanning, at, endOf(text, at + 1, here), 'string');
    if (here === '<') return movedTo(scanning, endOfTypeArguments(text, at));
    if (here === '{') return enterBraces(scanning, at);
    if (length > 0 && text[at + length] === '=') return recorded(scanning, at, at + length, 'attribute');
    return movedTo(scanning, at + Math.max(length, 1));
  };

  const inText = (scanning: ScanProgress): ScanProgress => {
    const {at} = scanning;
    const here = text[at];
    if (isJsxComment(text, at)) return recorded(scanning, at, endOf(text, at + 3, '*/}'), 'comment');
    if (text.startsWith('<!--', at)) return recorded(scanning, at, endOf(text, at + 4, '-->'), 'comment');
    if (here === '{') return enterBraces(scanning, at);
    if (here === '<' && /[A-Za-z/>]/.test(text[at + 1] ?? '')) return openTag(scanning, at);
    return movedTo(scanning, at + 1);
  };

  const step = (scanning: ScanProgress): ScanProgress => {
    const frame = innermost(scanning);
    if (frame.type === 'code') return inCode(scanning, frame);
    if (frame.type === 'tag') return inTag(scanning, frame);
    if (frame.type === 'template') return inTemplate(scanning, frame);
    return inText(scanning);
  };

  const stepAt = (scanning: ScanProgress, _glyph: string, at: number): ScanProgress =>
    at === scanning.at ? step(scanning) : scanning;
  const scanned = text.split('').reduce<ScanProgress>(stepAt, {
    at: 0, stack: [first], runs: [], code: [], stretch: {start: 0, end: 0}, lineComments: new Map(), elementEndedAt: -1
  });
  const last = innermost(scanned);
  const {runs} = last.type === 'template' && last.from < text.length
    ? withRun(scanned, last.from, text.length, 'string')
    : scanned;
  const code = new Set([...scanned.code, scanned.stretch].flatMap(positionsIn));
  return {runs: [...runs], isCode: Array.from({length: text.length}, (_, at) => code.has(at))};
};

type Scan = {
  typeScript: (text: string) => ScanResult;
  markup: (text: string) => ScanResult;
};

export const scan: Scan = {
  typeScript: text => scanFrom(text, {type: 'code', closesOnBrace: false, braces: 0}),
  markup: text => scanFrom(text, {type: 'text', openElements: Number.POSITIVE_INFINITY})
};

export type Run = {
  readonly start: number;
  readonly length: number;
  readonly kind: 'string' | 'comment' | 'tag' | 'attribute';
};

export type CodeState = {readonly type: 'code'; readonly closesOnBrace: boolean; readonly braces: number};
export type TagState = {readonly type: 'tag'; readonly closing: boolean};
type MarkupTextState = {readonly type: 'text'; readonly openElements: number};
export type TemplateLiteralState = {readonly type: 'template'; readonly from: number};
export type ScanState = CodeState | TagState | MarkupTextState | TemplateLiteralState;

type Stretch = {readonly start: number; readonly end: number};

export type ScanProgress = {
  readonly text: string;
  readonly at: number;
  readonly stack: readonly ScanState[];
  readonly runs: readonly Run[];
  readonly code: readonly Stretch[];
  readonly stretch: Stretch;
  readonly lineCommentStartsByEnd: ReadonlyMap<number, number>;
  readonly elementEndedAt: number;
};

const from = (text: string, first: ScanState): ScanProgress => ({
  text, at: 0, stack: [first], runs: [], code: [], stretch: {start: 0, end: 0},
  lineCommentStartsByEnd: new Map(), elementEndedAt: -1
});

const innermost = ({stack}: ScanProgress): ScanState => stack[stack.length - 1];

const entered = (scanning: ScanProgress, state: ScanState): ScanProgress =>
  ({...scanning, stack: [...scanning.stack, state]});

const exited = (scanning: ScanProgress): ScanProgress => ({...scanning, stack: scanning.stack.slice(0, -1)});

const withInnermost = (scanning: ScanProgress, state: ScanState): ScanProgress => entered(exited(scanning), state);

const movedTo = (scanning: ScanProgress, at: number): ScanProgress => ({...scanning, at});

const withRun = (scanning: ScanProgress, start: number, end: number, kind: Run['kind']): ScanProgress =>
  ({...scanning, runs: [...scanning.runs, {start, length: end - start, kind}]});

const recorded = (scanning: ScanProgress, start: number, end: number, kind: Run['kind']): ScanProgress =>
  movedTo(withRun(scanning, start, end, kind), end);

const pastCode = (scanning: ScanProgress): ScanProgress => {
  const {at, code, stretch} = scanning;
  const end = at + 1;
  return movedTo(stretch.end === at
    ? {...scanning, stretch: {...stretch, end}}
    : {...scanning, code: [...code, stretch], stretch: {start: at, end}}, end);
};

const isCode = ({text, code, stretch}: ScanProgress): readonly boolean[] => {
  const places = new Set([...code, stretch].flatMap(({start, end}) =>
    Array.from({length: end - start}, (_, offset) => start + offset)));
  return Array.from({length: text.length}, (_, at) => places.has(at));
};

export const scanProgress = {
  from, innermost, entered, exited, withInnermost, movedTo, withRun, recorded, pastCode, isCode
};

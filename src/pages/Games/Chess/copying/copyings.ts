import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Answered = {readonly id: string; readonly times: number};

export type Copying =
  | {readonly type: 'notCopied'}
  | ({readonly type: 'copied'} & Answered)
  | ({readonly type: 'refused'} & Answered)
  | {readonly type: 'gone'; readonly times: number};

export type CopyingChange =
  | {readonly type: 'copied'; readonly id: string}
  | {readonly type: 'refused'; readonly id: string}
  | {readonly type: 'gone'}
  | {readonly type: 'gamesBlocked'}
  | {readonly type: 'removalAsked'}
  | {readonly type: 'removalConfirmed'}
  | {readonly type: 'removalTurnedDown'};

const initial: Copying = {type: 'notCopied'};

const times = (copying: Copying): number => unions.caseOf(copying, {
  notCopied: (): number => 0,
  copied: (answered): number => answered.times,
  refused: (answered): number => answered.times,
  gone: (answered): number => answered.times
});

const reduce = reducers.from<Copying, CopyingChange>({
  copied: (copying, {id}): Copying => ({type: 'copied', id, times: times(copying) + 1}),
  refused: (copying, {id}): Copying => ({type: 'refused', id, times: times(copying) + 1}),
  gone: (copying): Copying => ({type: 'gone', times: times(copying) + 1}),
  gamesBlocked: (): Copying => initial,
  removalAsked: (): Copying => initial,
  removalConfirmed: (): Copying => initial,
  removalTurnedDown: (): Copying => initial
});

const change = actions.creatorsOf<CopyingChange>();

const copied = change('copied');
const refused = change('refused');
const gone = change('gone');
const gamesBlocked = change('gamesBlocked');
const removalAsked = change('removalAsked');
const removalConfirmed = change('removalConfirmed');
const removalTurnedDown = change('removalTurnedDown');

const wasRefused = (copying: Copying, id: string): boolean =>
  unions.someCaseOf(copying, {refused: (answered): boolean => answered.id === id}).orElse(false);

const saidOn = (copying: Copying, id: string): string => unions.someCaseOf(copying, {
  copied: (answered): string => answered.id === id ? 'Copied to your boards.' : '',
  refused: (answered): string => answered.id === id ? 'This browser did not let this site copy the game.' : ''
}).orElse('');

const foundNoGame = (copying: Copying): boolean =>
  unions.someCaseOf(copying, {gone: (): boolean => true}).orElse(false);

export const copyings = {
  initial, reduce, copied, refused, gone, gamesBlocked, removalAsked, removalConfirmed, removalTurnedDown,
  times, wasRefused, saidOn, foundNoGame
};

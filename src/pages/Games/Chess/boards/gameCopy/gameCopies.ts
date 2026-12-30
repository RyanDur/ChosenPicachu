import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type AnsweredCopy = {readonly id: string; readonly times: number};

type Answer =
  | {readonly type: 'notCopied'}
  | ({readonly type: 'copied'} & AnsweredCopy)
  | ({readonly type: 'refused'} & AnsweredCopy)
  | {readonly type: 'gone'; readonly times: number};

export type GameCopy = {readonly player?: string} & Answer;

export type GameCopyChange =
  | {readonly type: 'copied'; readonly id: string}
  | {readonly type: 'refused'; readonly id: string}
  | {readonly type: 'gone'}
  | {readonly type: 'playerChanged'; readonly player?: string}
  | {readonly type: 'storageBlocked'}
  | {readonly type: 'removalAsked'}
  | {readonly type: 'removalConfirmed'}
  | {readonly type: 'removalTurnedDown'};

const initial = (player?: string): GameCopy => ({player, type: 'notCopied'});

const times = (gameCopy: GameCopy): number => unions.caseOf(gameCopy, {
  notCopied: (): number => 0,
  copied: (answered): number => answered.times,
  refused: (answered): number => answered.times,
  gone: (answered): number => answered.times
});

const reduce = reducers.from<GameCopy, GameCopyChange>({
  copied: (gameCopy, {id}): GameCopy => ({player: gameCopy.player, type: 'copied', id, times: times(gameCopy) + 1}),
  refused: (gameCopy, {id}): GameCopy => ({player: gameCopy.player, type: 'refused', id, times: times(gameCopy) + 1}),
  gone: (gameCopy): GameCopy => ({player: gameCopy.player, type: 'gone', times: times(gameCopy) + 1}),
  playerChanged: (_, {player}): GameCopy => initial(player),
  storageBlocked: ({player}): GameCopy => initial(player),
  removalAsked: ({player}): GameCopy => initial(player),
  removalConfirmed: ({player}): GameCopy => initial(player),
  removalTurnedDown: ({player}): GameCopy => initial(player)
});

const change = actions.creatorsOf<GameCopyChange>();

const copied = change('copied');
const refused = change('refused');
const gone = change('gone');
const playerChanged = change('playerChanged');
const storageBlocked = change('storageBlocked');
const removalAsked = change('removalAsked');
const removalConfirmed = change('removalConfirmed');
const removalTurnedDown = change('removalTurnedDown');

const hasWords = ({type}: GameCopy): boolean => type !== 'notCopied';

const wasRefused = (gameCopy: GameCopy, id: string): boolean =>
  unions.someCaseOf(gameCopy, {refused: (answered): boolean => answered.id === id}).orElse(false);

const saidOn = (gameCopy: GameCopy, id: string): string => unions.someCaseOf(gameCopy, {
  copied: (answered): string => answered.id === id ? 'Copied to your boards.' : '',
  refused: (answered): string => answered.id === id ? 'This browser did not let this site copy the game.' : ''
}).orElse('');

const foundNothing = (gameCopy: GameCopy): boolean =>
  unions.someCaseOf(gameCopy, {gone: (): boolean => true}).orElse(false);

export const gameCopies = {
  initial, reduce,
  copied, refused, gone, playerChanged, storageBlocked, removalAsked, removalConfirmed, removalTurnedDown,
  hasWords, times, wasRefused, saidOn, foundNothing
};

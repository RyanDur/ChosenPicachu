import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Move} from '@components/chess';
import {game, gameChange, Game, GameAction} from '@components/chess/game';
import {KeepFailure} from '../../keptGames';
import {Draws, draws} from '../draws';
import {GameClock} from './gameClock';
import {OpenGameAction, OutMove} from './openGameChange';

export type OpenGame = {
  readonly played: Game;
  readonly out?: OutMove;
  readonly isResigning: boolean;
  readonly draws: Draws;
  readonly hasHeardFromLichess: boolean;
  readonly notKept?: KeepFailure;
  readonly newlyNotKept: boolean;
  readonly everKept: boolean;
  readonly movesMadeHere: number;
  readonly clock?: GameClock;
};

const begun = (
  {played = game.start, everKept = false, clock}: Partial<Pick<OpenGame, 'played' | 'everKept' | 'clock'>> = {}
): OpenGame => ({
  played,
  isResigning: false,
  draws: draws.none,
  hasHeardFromLichess: false,
  newlyNotKept: false,
  everKept,
  movesMadeHere: 0,
  clock
});

const madeHere = (action: OpenGameAction): boolean => unions.someCaseOf(action, {
  pressed: (): boolean => true,
  became: (): boolean => true,
  ended: (): boolean => true,
  timePassed: (): boolean => true
}).orElse(false);

const settledMoves = ({out, played}: OpenGame): readonly Move[] =>
  maybe(out).map(({after}) => after).orElse(played.moves);

const after = (open: OpenGame, action: GameAction): OpenGame => {
  const played = gameChange.reduce(open.played, action);
  const sameHappening = played.lastHappening === open.played.lastHappening;
  const playedHere = madeHere(action) && played.moves.length > open.played.moves.length;
  return {
    ...open,
    played,
    newlyNotKept: open.newlyNotKept && sameHappening,
    movesMadeHere: open.movesMadeHere + (playedHere ? 1 : 0)
  };
};

const explained = (open: OpenGame, because: string): OpenGame => after(open, gameChange.explained({because}));

export const openGame = {begun, madeHere, settledMoves, after, explained};

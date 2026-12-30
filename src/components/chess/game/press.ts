import {maybe, Maybe} from '@ryandur/sand';
import {actions} from '@components/store';
import {Move} from '../move';
import {pieces, Placement, Promoted, Side} from '../pieces';
import {arbiter, GameStanding, placement, Refusal} from '../rules';
import {Square} from '../squares';
import {Game, game} from './game';

export type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
export type LetGo = {readonly type: 'letGo'};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = {readonly type: 'put'; readonly move: Move};
type LastRankReached = {readonly type: 'lastRankReached'; readonly move: Move};
type TurnedAway = {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal};

export type PressOutcome = PlaceMoved | LetGo | Picked | Put | LastRankReached | TurnedAway;

const outcomeOf = actions.creatorsOf<PressOutcome>();

const placeMoved = outcomeOf('placeMoved');
const letGo = outcomeOf('letGo');
const picked = outcomeOf('picked');
const put = outcomeOf('put');
const lastRankReached = outcomeOf('lastRankReached');
const turnedAway = outcomeOf('turnedAway');

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const outcomeHolding = (standing: GameStanding, from: Square, square: Square): PressOutcome => {
  if (square === from) return letGo();
  if (sameSide(standing.placed, from, square)) return picked({square});
  return arbiter.judge(standing, {from, to: square}).either(
    (move): PressOutcome => pieces.promotes(standing.placed, from, square) ? lastRankReached({move}) : put({move}),
    refusal => turnedAway({square, refusal})
  );
};

const outcomeEmptyHanded = (standing: GameStanding, square: Square): PressOutcome =>
  arbiter.pickUp(standing, square).either(
    (allowed): PressOutcome => sideOn(standing.placed, allowed)
      .map((): PressOutcome => picked({square: allowed}))
      .orElse(placeMoved({to: allowed})),
    refusal => turnedAway({square, refusal})
  );

const outcome = (played: Game, square: Square): PressOutcome => {
  const standing: GameStanding = {...game.standing(played), over: game.hasEnded(played)};
  return maybe(played.picked).either(
    from => outcomeHolding(standing, from, square),
    () => outcomeEmptyHanded(standing, square)
  );
};

const promotion = (played: Game, becomes: Promoted): PressOutcome =>
  maybe(played.promoting).map((move): PressOutcome => put({move: {...move, becomes}})).orElse(letGo());

export const press = {outcome, promotion};

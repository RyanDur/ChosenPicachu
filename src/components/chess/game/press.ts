import {maybe, Maybe} from '@ryandur/sand';
import {pieces, Placement, Promoted, Side} from '../pieces';
import {arbiter, GameStanding, placement} from '../rules';
import {Square} from '../squares';
import {Game, game} from './game';
import {gameActions, PressOutcome} from './gameActions';
import {playedMoves} from './playedMoves';

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const outcomeHolding = (standing: GameStanding, from: Square, square: Square): PressOutcome => {
  if (square === from) return gameActions.released();
  if (sameSide(standing.placed, from, square)) return gameActions.picked({square});
  return arbiter.judge(standing, {from, to: square}).either(
    (move): PressOutcome => pieces.promotes(standing.placed, from, square)
      ? gameActions.lastRankReached({move})
      : gameActions.moveMade({move}),
    refusal => gameActions.turnedAway({square, refusal})
  );
};

const outcomeEmptyHanded = (standing: GameStanding, square: Square): PressOutcome =>
  arbiter.pickUp(standing, square).either(
    (allowed): PressOutcome => sideOn(standing.placed, allowed)
      .map((): PressOutcome => gameActions.picked({square: allowed}))
      .orElse(gameActions.placeMoved({to: allowed})),
    refusal => gameActions.turnedAway({square, refusal})
  );

const outcome = (played: Game, square: Square): PressOutcome => {
  const standing: GameStanding = {...playedMoves.standing(played.moves), over: game.hasEnded(played)};
  return maybe(played.picked).either(
    from => outcomeHolding(standing, from, square),
    () => outcomeEmptyHanded(standing, square)
  );
};

const promotion = (played: Game, becomes: Promoted): PressOutcome =>
  maybe(played.promoting)
    .map((move): PressOutcome => gameActions.moveMade({move: {...move, becomes}}))
    .orElse(gameActions.released());

export const press = {outcome, promotion};

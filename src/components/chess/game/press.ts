import {maybe, Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Board, board, pieces, Promoted, Side} from '../pieces';
import {arbiter, refusals, Standing} from '../rules';
import {Square} from '../squares';
import {Game, game} from './game';
import {gameActions, PressOutcome} from './gameActions';
import {playedMoves} from './playedMoves';

const sideOn = (placed: Board, square: Square): Maybe<Side> =>
  board.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Board, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const outcomeHolding = (standing: Standing, from: Square, square: Square): PressOutcome => {
  if (square === from) return gameActions.released();
  if (sameSide(standing.placed, from, square)) return gameActions.picked({square});
  return arbiter.judge(standing, {from, to: square}).either(
    (move): PressOutcome => pieces.promotes(standing.placed, from, square)
      ? gameActions.lastRankReached({move})
      : gameActions.moveMade({move}),
    refusal => gameActions.turnedAway({square, refusal})
  );
};

const outcomeEmptyHanded = (standing: Standing, square: Square): PressOutcome =>
  arbiter.pickUp(standing, square).either(
    (allowed): PressOutcome => sideOn(standing.placed, allowed)
      .map((): PressOutcome => gameActions.picked({square: allowed}))
      .orElse(gameActions.placeMoved({to: allowed})),
    refusal => gameActions.turnedAway({square, refusal})
  );

const outcomeInPlay = (played: Game, square: Square): PressOutcome => {
  const standing = playedMoves.standing(played.moves);
  return maybe(played.picked).either(
    from => outcomeHolding(standing, from, square),
    () => outcomeEmptyHanded(standing, square)
  );
};

const outcome = (played: Game, square: Square): PressOutcome => unions.caseOf(game.state(played), {
  ended: (): PressOutcome => gameActions.turnedAway({square, refusal: refusals.gameOver}),
  inPlay: (): PressOutcome => outcomeInPlay(played, square)
});

const promotion = (played: Game, becomes: Promoted): PressOutcome =>
  maybe(played.promoting)
    .map((move): PressOutcome => gameActions.moveMade({move: {...move, becomes}}))
    .orElse(gameActions.released());

export const press = {outcome, promotion};

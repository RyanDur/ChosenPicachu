import {maybe, Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Move} from '../move';
import {Piece, pieces, Placement, Side} from '../pieces';
import {arbiter, Castle, placement} from '../rules';
import {Square} from '../squares';
import {Game} from './game';
import {playedMoves} from './playedMoves';

export type Voice = {
  readonly mover: (piece: Piece) => string;
  readonly castler: (side: Side) => string;
  readonly standing: string;
};

const takingSaid = (before: Placement, move: Move): string =>
  placement.pieceOn(before, move.to).map(({kind}) => `, taking a ${kind}`)
    .or(() => placement.takenEnPassant(before, move).map(() => ', taking a pawn in passing'))
    .orElse('');

const becomingSaid = ({becomes}: Move): string => maybe(becomes).map(kind => `, becoming a ${kind}`).orElse('');

const castlingSaid = ({side, wing}: Castle, {castler}: Voice): string => `${castler(side)} on the ${wing}’s side`;

const moveSaid = (before: Placement, move: Move, voice: Voice): Maybe<string> => placement.castleMadeBy(before, move)
  .map(castle => castlingSaid(castle, voice))
  .or(() => placement.pieceOn(before, move.from).map(piece => [
    `${voice.mover(piece)}, ${move.from} to ${move.to}`, takingSaid(before, move), becomingSaid(move)
  ].join('')));

const pieceSaid = ({moves}: Game, square: Square): string => placement.pieceOn(playedMoves.placement(moves), square)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${square}`)
  .orElse(square);

const moveHeard = (played: Game, voice: Voice): string => playedMoves.last(played.moves)
  .mBind(move => moveSaid(playedMoves.placementBeforeLast(played.moves), move, voice))
  .map(saidMove => `${saidMove}. ${voice.standing}`)
  .orElse(voice.standing);

const bySide = (standing: string): Voice => ({
  mover: ({side, kind}) => `${pieces.sideNamed(side)} ${kind}`,
  castler: side => `${pieces.sideNamed(side)} castles`,
  standing
});

const heard = (played: Game, voice: Voice): string => unions.caseOf(played.lastHappening, {
  started: (): string => voice.standing,
  pickedUp: ({square}): string => `${pieceSaid(played, square)}, picked up`,
  released: ({square}): string => `${pieceSaid(played, square)}, let go`,
  moved: (): string => moveHeard(played, voice),
  turnedAway: ({square, refusal}): string => `${pieceSaid(played, square)}. ${arbiter.reasonFor(refusal)}`,
  sentBack: ({because}): string => because,
  explained: ({because}): string => because,
  reasonCleared: (): string => '',
  standingTold: (): string => voice.standing,
  ended: (): string => voice.standing
});

const refusalSaid = ({lastHappening}: Game): string => unions.someCaseOf(lastHappening, {
  turnedAway: ({refusal}): string => arbiter.reasonFor(refusal),
  sentBack: ({because}): string => because,
  explained: ({because}): string => because
}).orElse('');

const turnSaid = (side: Side, isCheck: boolean): string => `${isCheck ? 'Check. ' : ''}${pieces.sideNamed(side)} to move`;

const drawClaimSaid = 'This position has come up three times. Either player can claim a draw from the Game menu.';

export const spokenGame = {heard, bySide, turnSaid, drawClaimSaid, refusalSaid};

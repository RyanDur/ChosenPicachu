import {unions} from '@components/unions';
import {Kind, pieces, Side} from '../pieces';

type GameOver = {readonly type: 'gameOver'};
type OtherSidesPiece = {readonly type: 'otherSidesPiece'; readonly side: Side};
type OutOfReach = {readonly type: 'outOfReach'; readonly kind: Kind};
type CannotCastle = {readonly type: 'cannotCastle'};
type StaysInCheck = {readonly type: 'staysInCheck'};
type ExposesKing = {readonly type: 'exposesKing'};

export type Refusal = GameOver | OtherSidesPiece | OutOfReach | CannotCastle | StaysInCheck | ExposesKing;

const gameOver: Refusal = {type: 'gameOver'};

const reasonFor = (refusal: Refusal): string => unions.caseOf(refusal, {
  gameOver: (): string => 'The game is over, so no piece can move.',
  otherSidesPiece: ({side}): string =>
    `That piece is ${pieces.sideNamed(side)}’s, and it is ${pieces.sideNamed(pieces.otherSide(side))}’s move.`,
  outOfReach: (refused): string => `That move was turned away. ${pieces.ruleOf(refused.kind)}`,
  cannotCastle: (): string => 'That move was turned away. '
    + 'To castle, the king and that rook must not have moved, the squares between them must be empty, '
    + 'and the king must not be in check or cross an attacked square.',
  staysInCheck: (): string =>
    'That move was turned away. Your king is in check, and that move does not end the check.',
  exposesKing: (): string => 'That move was turned away. It would leave your own king attacked.'
});

export const refusals = {gameOver, reasonFor};

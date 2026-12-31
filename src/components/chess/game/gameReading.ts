import {maybe, Maybe, not} from '@ryandur/sand';
import {endings, Players} from '../endings';
import {Move} from '../move';
import {pieces, Side} from '../pieces';
import {arbiter, BoardSquare, check, GameStanding, placement, positions} from '../rules';
import {Square} from '../squares';
import {Game, game} from './game';
import {playedMoves} from './playedMoves';
import {spokenGame, Voice} from './spokenGame';

export type Offer = 'canMove' | 'canTake' | 'none';

type GameSquare = BoardSquare & {
  offer: () => Offer;
  promotes: () => boolean;
  isInCheck: () => boolean;
  cameFrom: () => Maybe<Square>;
};

export type Reading = {
  readonly hasEnded: () => boolean;
  readonly isToMove: (side: Side) => boolean;
  readonly isCheck: () => boolean;
  readonly isWonBy: (side: Side) => boolean;
  readonly isDrawn: () => boolean;
  readonly said: () => string;
  readonly refusalSaid: () => string;
  readonly endingSaidOf: (players: Players) => Maybe<string>;
  readonly heard: () => string;
  readonly heardIn: (voice: Voice) => string;
  readonly canClaimDraw: () => boolean;
  readonly claimSaid: () => string;
  readonly on: (square: Square) => GameSquare;
};

export type ReplayPoint = {readonly upTo: number; readonly steppedForward: boolean};

type ShownBoard = {
  readonly standing: GameStanding;
  readonly picked?: Square;
  readonly attackedKing: Maybe<Square>;
  readonly movedHere: readonly Move[];
};

const offerSaid: Readonly<Record<Offer, string>> = {
  canMove: ', your piece can move here',
  canTake: ', your piece can take here',
  none: ''
};

const offerFor = (standing: GameStanding, move: Move): Offer => {
  if (not(arbiter.offers(standing, move))) return 'none';
  return placement.takes(standing.placed, move) ? 'canTake' : 'canMove';
};

const piecesMovedHere = (played: Game): readonly Move[] => maybe(played.movedHere)
  .map(move => placement.everyPieceMoved(playedMoves.boardBeforeLast(played.moves), move))
  .orElse([]);

const asItStood = (played: Game, {upTo, steppedForward}: ReplayPoint): Game => {
  const moves = played.moves.slice(0, upTo);
  return {...played, moves, movedHere: steppedForward ? moves[moves.length - 1] : undefined};
};

const squareOn = ({standing, picked, attackedKing, movedHere}: ShownBoard, square: Square): GameSquare => {
  const {placed} = standing;
  const boardSquare = placement.on(placed, square);
  const offer = maybe(picked).map(from => offerFor(standing, {from, to: square})).orElse('none');
  const promotes = offer !== 'none' && maybe(picked).map(from => pieces.promotes(placed, from, square)).orElse(false);
  const isInCheck = attackedKing.map(king => king === square).orElse(false);
  return {
    named: () => [
      boardSquare.named(),
      picked === square ? ', picked up' : '',
      isInCheck ? ', in check' : '',
      offerSaid[offer]
    ].join(''),
    whenOccupied: boardSquare.whenOccupied,
    offer: () => offer,
    promotes: () => promotes,
    isInCheck: () => isInCheck,
    cameFrom: () => maybe(movedHere.find(({to}) => to === square)).map(({from}) => from)
  };
};

const of = (played: Game, replayPoint?: ReplayPoint): Reading => {
  const shown = maybe(replayPoint).map(to => asItStood(played, to)).orElse(played);
  const ending = game.still(played).ended;
  const over = ending.map(() => true).orElse(false);
  const standing: GameStanding = {...playedMoves.standing(shown.moves), over};
  const {placed, turn} = standing;
  const winner = ending.mBind(endings.winner);
  const attackedKing = check.kingUnderAttack(placed, turn);
  const isCheck = attackedKing.map(() => true).orElse(false);
  const shownBoard: ShownBoard = {standing, picked: played.picked, attackedKing, movedHere: piecesMovedHere(shown)};
  const said = ending.map(endings.said).orElse(spokenGame.turnSaid(turn, isCheck));
  const canClaimDraw = not(over) && positions.timesSeen(played.moves) >= 3;
  const claimSaid = canClaimDraw ? spokenGame.drawClaimSaid : '';
  return {
    hasEnded: () => over,
    isToMove: side => not(over) && side === turn,
    isCheck: () => isCheck,
    isWonBy: side => winner.map(won => won === side).orElse(false),
    isDrawn: () => ending.map(endings.isDraw).orElse(false),
    said: () => said,
    refusalSaid: () => spokenGame.refusalSaid(played),
    endingSaidOf: players => ending.map(recorded => endings.saidOf(recorded, players)),
    heard: () => spokenGame.heard(shown, spokenGame.bySide(canClaimDraw ? `${said}. ${claimSaid}` : said)),
    heardIn: voice => spokenGame.heard(shown, voice),
    canClaimDraw: () => canClaimDraw,
    claimSaid: () => claimSaid,
    on: square => squareOn(shownBoard, square)
  };
};

export const gameReading = {of};

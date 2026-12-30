import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Ending, endings, Players, ToldEnding} from '../endings';
import {Position} from '../fen';
import {Move} from '../move';
import {Piece, pieces, Placement, Side} from '../pieces';
import {
  arbiter, BoardSquare, Castle, check, GameStanding, placement, positions, Refusal, Standing
} from '../rules';
import {Square} from '../squares';

type Happening =
  | {readonly type: 'started'}
  | {readonly type: 'pickedUp'; readonly square: Square}
  | {readonly type: 'letGo'; readonly square: Square}
  | {readonly type: 'moved'}
  | {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal}
  | {readonly type: 'sentBack'; readonly because: string}
  | {readonly type: 'explained'; readonly because: string}
  | {readonly type: 'reasonCleared'}
  | {readonly type: 'standingTold'}
  | {readonly type: 'ended'};

export type Offer = 'canMove' | 'canTake' | 'none';

type GameSquare = BoardSquare & {
  offer: () => Offer;
  promotes: () => boolean;
  isInCheck: () => boolean;
  cameFrom: () => Maybe<Square>;
};

export type Voice = {
  readonly mover: (piece: Piece) => string;
  readonly castler: (side: Side) => string;
  readonly standing: string;
};

export type Reading = {
  readonly hasEnded: () => boolean;
  readonly isToMove: (side: Side) => boolean;
  readonly isCheck: () => boolean;
  readonly isWonBy: (side: Side) => boolean;
  readonly isDrawn: () => boolean;
  readonly said: () => string;
  readonly endingSaidOf: (players: Players) => Maybe<string>;
  readonly heard: () => string;
  readonly heardIn: (voice: Voice) => string;
  readonly canClaimDraw: () => boolean;
  readonly claimSaid: () => string;
  readonly on: (square: Square) => GameSquare;
};

export type Game = {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly movedHere?: Move;
  readonly picked?: Square;
  readonly promoting?: Move;
  readonly ending?: ToldEnding;
  readonly judge?: 'server';
  readonly lastHappening: Happening;
};

export type StillBoard = {readonly position: Position; readonly ended: Maybe<Ending>};

export type GameRecord = Pick<Game, 'moves' | 'ending'>;

type JudgedRecord = GameRecord & Pick<Game, 'judge'>;

export type ReplayPoint = {readonly upTo: number; readonly steppedForward: boolean};

const start: Game = {place: 'e2', moves: [], lastHappening: {type: 'started'}};

const comeBackTo = ({moves, ending, judge}: JudgedRecord): Game => {
  const place = maybe(moves[moves.length - 1]).map(({to}) => to).orElse(start.place);
  return {...start, place, moves, ending, judge};
};

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const isSameMove = (one: Move, other: Move): boolean =>
  one.from === other.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const standing = (played: Game): Standing =>
  ({placed: placementOf(played), moves: played.moves, turn: turn(played)});

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending)
    .or(() => played.judge === 'server' ? nothing() : arbiter.endingOf(standing(played)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const canClaimDraw = (played: Game): boolean => not(hasEnded(played)) && positions.timesSeen(played.moves) >= 3;

const hasMove = (played: Game): boolean => arbiter.hasMove(standing(played));

const still = (played: Game): StillBoard => ({
  position: {placed: placementOf(played), turn: turn(played), movesPlayed: played.moves.length},
  ended: endingOf(played)
});

const offerSaid: Readonly<Record<Offer, string>> = {
  canMove: ', your piece can move here',
  canTake: ', your piece can take here',
  none: ''
};

const offerFor = (standing: GameStanding, move: Move): Offer => {
  if (not(arbiter.offers(standing, move))) return 'none';
  return placement.takes(standing.placed, move) ? 'canTake' : 'canMove';
};

const lastMove = (played: Game): Maybe<Move> => maybe(played.moves[played.moves.length - 1]);

const placementBeforeLastMove = (played: Game): Placement => placementAfter(played.moves.slice(0, -1));

const piecesMovedHere = (played: Game): readonly Move[] => maybe(played.movedHere)
  .map(move => placement.everyPieceMoved(placementBeforeLastMove(played), move))
  .orElse([]);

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

const pieceSaid = (played: Game, square: Square): string => placement.pieceOn(placementOf(played), square)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${square}`)
  .orElse(square);

const moveHeard = (played: Game, voice: Voice): string => lastMove(played)
  .mBind(move => moveSaid(placementBeforeLastMove(played), move, voice))
  .map(saidMove => `${saidMove}. ${voice.standing}`)
  .orElse(voice.standing);

const bySide = (standing: string): Voice => ({
  mover: ({side, kind}) => `${pieces.sideNamed(side)} ${kind}`,
  castler: side => `${pieces.sideNamed(side)} castles`,
  standing
});

const heardOf = (played: Game, voice: Voice): string => unions.caseOf(played.lastHappening, {
  started: (): string => voice.standing,
  pickedUp: ({square}): string => `${pieceSaid(played, square)}, picked up`,
  letGo: ({square}): string => `${pieceSaid(played, square)}, let go`,
  moved: (): string => moveHeard(played, voice),
  turnedAway: ({square, refusal}): string => `${pieceSaid(played, square)}. ${arbiter.reasonFor(refusal)}`,
  sentBack: ({because}): string => because,
  explained: ({because}): string => because,
  reasonCleared: (): string => '',
  standingTold: (): string => voice.standing,
  ended: (): string => voice.standing
});

const reason = ({lastHappening}: Game): string => unions.someCaseOf(lastHappening, {
  turnedAway: ({refusal}): string => arbiter.reasonFor(refusal),
  sentBack: ({because}): string => because,
  explained: ({because}): string => because
}).orElse('');

const asItStood = (played: Game, {upTo, steppedForward}: ReplayPoint): Game => {
  const moves = played.moves.slice(0, upTo);
  return {...played, moves, movedHere: steppedForward ? moves[moves.length - 1] : undefined};
};

const read = (played: Game, replayPoint?: ReplayPoint): Reading => {
  const shown = maybe(replayPoint).map(to => asItStood(played, to)).orElse(played);
  const shownStanding = standing(shown);
  const {placed, turn: side} = shownStanding;
  const ending = endingOf(played);
  const over = ending.map(() => true).orElse(false);
  const winner = ending.mBind(endings.winner);
  const gameStanding: GameStanding = {...shownStanding, over};
  const movedHere = piecesMovedHere(shown);
  const attackedKing = check.kingUnderAttack(placed, side);
  const isCheck = attackedKing.map(() => true).orElse(false);
  const checkSaid = isCheck ? 'Check. ' : '';
  const said = ending.map(endings.said).orElse(`${checkSaid}${pieces.sideNamed(side)} to move`);
  const isClaimOpen = canClaimDraw(played);
  const claimSaid = isClaimOpen
    ? 'This position has come up three times. Either player can claim a draw from the Game menu.'
    : '';
  return {
    hasEnded: () => over,
    isToMove: asked => not(over) && asked === side,
    isCheck: () => isCheck,
    isWonBy: asked => winner.map(won => won === asked).orElse(false),
    isDrawn: () => ending.map(endings.isDraw).orElse(false),
    said: () => said,
    endingSaidOf: players => ending.map(recorded => endings.saidOf(recorded, players)),
    heard: () => heardOf(shown, bySide(isClaimOpen ? `${said}. ${claimSaid}` : said)),
    heardIn: voice => heardOf(shown, voice),
    canClaimDraw: () => isClaimOpen,
    claimSaid: () => claimSaid,
    on: square => {
      const squareReading = placement.on(placed, square);
      const offer = maybe(played.picked).map(from => offerFor(gameStanding, {from, to: square})).orElse('none');
      const promotes = offer !== 'none'
        && maybe(played.picked).map(from => pieces.promotes(placed, from, square)).orElse(false);
      const isInCheck = attackedKing.map(king => king === square).orElse(false);
      return {
        named: () => [
          squareReading.named(),
          played.picked === square ? ', picked up' : '',
          isInCheck ? ', in check' : '',
          offerSaid[offer]
        ].join(''),
        whenOccupied: squareReading.whenOccupied,
        offer: () => offer,
        promotes: () => promotes,
        isInCheck: () => isInCheck,
        cameFrom: () => maybe(movedHere.find(({to}) => to === square)).map(({from}) => from)
      };
    }
  };
};

export const game = {
  start, comeBackTo, areSameMoves, placement: placementOf, standing, turn, hasEnded, hasMove, canClaimDraw,
  still, read, reason
};

import {has, maybe, Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {pieces, Promoted, Side} from './pieces';
import {Castle} from './castles';
import {Move} from './move';
import {OnASquare, Placement, placement} from './placement';
import {check} from './check';
import {arbiter, GameStanding, Refusal, Standing} from './arbiter';
import {Ending, endings, SaidByThePlayers} from './endings';
import {positions} from './positions';

type Happening =
  | {readonly type: 'started'}
  | {readonly type: 'pickedUp'; readonly square: Square}
  | {readonly type: 'letGo'; readonly square: Square}
  | {readonly type: 'moved'; readonly detailsHidden?: boolean}
  | {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal}
  | {readonly type: 'reasonCleared'}
  | {readonly type: 'ended'};

export type Offer = 'canMove' | 'canTake' | 'none';

type OnTheBoard = OnASquare & {
  offer: () => Offer;
  promotes: () => boolean;
  isInCheck: () => boolean;
  cameFrom: () => Maybe<Square>;
};

export type Reading = {
  readonly hasEnded: () => boolean;
  readonly isToMove: (side: Side) => boolean;
  readonly isWonBy: (side: Side) => boolean;
  readonly isDrawn: () => boolean;
  readonly said: () => string;
  readonly heard: () => string;
  readonly canClaimADraw: () => boolean;
  readonly claimSaid: () => string;
  readonly claimCameWithDetailsHidden: () => boolean;
  readonly on: (square: Square) => OnTheBoard;
};

export type Game = {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly movedHere?: Move;
  readonly picked?: Square;
  readonly promoting?: Move;
  readonly ending?: SaidByThePlayers;
  readonly lastHappening: Happening;
};

type SoFar = Pick<Game, 'moves' | 'ending'>;

export type GoneBack = {readonly upTo: number; readonly steppedForward: boolean};

type AsItWasPlayed = {readonly detailsHidden?: boolean};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type Pressed = AsItWasPlayed & {readonly type: 'pressed'; readonly square: Square};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = AsItWasPlayed & {readonly type: 'put'; readonly move: Move};
type Promoting = {readonly type: 'promoting'; readonly move: Move};
type Became = {readonly type: 'became'; readonly kind: Promoted};
type LetGo = {readonly type: 'letGo'};
type TurnedAway = {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal};
type Ended = {readonly type: 'ended'; readonly ending: SaidByThePlayers};
type PlayedElsewhere = AsItWasPlayed & {readonly type: 'playedElsewhere'; readonly soFar: SoFar};

export type GameAction = PlaceMoved | Pressed | Became | LetGo | Ended | PlayedElsewhere;

type Change = Exclude<GameAction, Pressed | Became> | Picked | Put | Promoting | TurnedAway;

const start: Game = {place: 'e2', moves: [], lastHappening: {type: 'started'}};

const placeMoved = (to: Square): PlaceMoved => ({type: 'placeMoved', to});
const pressed = (square: Square, {detailsHidden}: AsItWasPlayed = {}): Pressed =>
  ({type: 'pressed', square, detailsHidden});
const picked = (square: Square): Picked => ({type: 'picked', square});
const put = (move: Move, {detailsHidden}: AsItWasPlayed = {}): Put => ({type: 'put', move, detailsHidden});
const promoting = (move: Move): Promoting => ({type: 'promoting', move});
const became = (kind: Promoted): Became => ({type: 'became', kind});
const letGo = (): LetGo => ({type: 'letGo'});
const turnedAway = (square: Square, refusal: Refusal): TurnedAway => ({type: 'turnedAway', square, refusal});
const playedElsewhere = (soFar: SoFar, {detailsHidden}: AsItWasPlayed = {}): PlayedElsewhere =>
  ({type: 'playedElsewhere', soFar, detailsHidden});

const comeBackTo = ({moves, ending}: SoFar): Game => {
  const place = maybe(moves[moves.length - 1]).map(({to}) => to).orElse(start.place);
  return {...start, place, moves, ending};
};

const withNoReason = (played: Game): Game => unions.someCaseOf(played.lastHappening, 'type', {
  turnedAway: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}})
}).orElse(played);

const changed = (played: Game, change: Change): Game => unions.caseOf(change, 'type', {
  placeMoved: ({to}): Game => ({...played, place: to}),
  picked: ({square}): Game => ({...played, place: square, picked: square, lastHappening: {type: 'pickedUp', square}}),
  put: ({move, detailsHidden}): Game => ({
    place: move.to,
    moves: [...played.moves, move],
    movedHere: move,
    lastHappening: {type: 'moved', detailsHidden}
  }),
  promoting: ({move}): Game => ({...played, place: move.to, promoting: move}),
  letGo: (): Game => maybe(played.picked)
    .map((square): Game =>
      ({...played, picked: undefined, promoting: undefined, lastHappening: {type: 'letGo', square}}))
    .orElse(withNoReason(played)),
  turnedAway: ({square, refusal}): Game =>
    ({...played, place: square, lastHappening: {type: 'turnedAway', square, refusal}}),
  ended: ({ending}): Game => ({...played, picked: undefined, ending, lastHappening: {type: 'ended'}}),
  playedElsewhere: ({soFar, detailsHidden}): Game => ({
    ...comeBackTo(soFar),
    place: played.place,
    lastHappening: has(soFar.ending) ? {type: 'ended'} : {type: 'moved', detailsHidden}
  })
});

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const standingOf = (played: Game): Standing =>
  ({placed: placementOf(played), moves: played.moves, turn: turn(played)});

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending).or(() => endings.reachedOnTheBoard(standingOf(played)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const resigned = (played: Game): Ended => ({type: 'ended', ending: {type: 'resigned', side: turn(played)}});
const drawAgreed = (): Ended => ({type: 'ended', ending: {type: 'drawn'}});
const drawClaimed = (): Ended => ({type: 'ended', ending: {type: 'drawClaimed'}});

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const gameStandingOf = (played: Game): GameStanding => ({...standingOf(played), over: hasEnded(played)});

const pressedHolding = (standing: GameStanding, from: Square, {square, detailsHidden}: Pressed): Change => {
  if (square === from) return letGo();
  if (sameSide(standing.placed, from, square)) return picked(square);
  return arbiter.judge(standing, {from, to: square})
    .either(
      (move): Change => arbiter.promotes(standing.placed, move) ? promoting(move) : put(move, {detailsHidden}),
      refusal => turnedAway(square, refusal)
    );
};

const pressedEmptyHanded = (standing: GameStanding, square: Square): Change =>
  arbiter.pickUp(standing, square).either(
    (allowed): Change => sideOn(standing.placed, allowed)
      .map((): Change => picked(allowed))
      .orElse(placeMoved(allowed)),
    refusal => turnedAway(square, refusal)
  );

const whatAPressDoes = (played: Game, press: Pressed): Change => {
  const standing = gameStandingOf(played);
  return maybe(played.picked).either(
    from => pressedHolding(standing, from, press),
    () => pressedEmptyHanded(standing, press.square)
  );
};

const whatAChoiceDoes = (played: Game, becomes: Promoted): Change =>
  maybe(played.promoting).map((move): Change => put({...move, becomes})).orElse(letGo());

const claimIsOpen = (played: Game): boolean => not(hasEnded(played)) && positions.timesSeen(played.moves) >= 3;

const isClaim = (action: GameAction): boolean => unions.someCaseOf(action, 'type', {
  ended: ({ending}): boolean => unions.someCaseOf(ending, 'type', {drawClaimed: (): boolean => true}).orElse(false)
}).orElse(false);

const whatAnActionDoes = (played: Game, action: GameAction): Change => unions.caseOf(action, 'type', {
  placeMoved: (moved): Change => moved,
  pressed: (press): Change => whatAPressDoes(played, press),
  became: ({kind}): Change => whatAChoiceDoes(played, kind),
  letGo: (escaped): Change => escaped,
  ended: (ended): Change => ended,
  playedElsewhere: (elsewhere): Change => elsewhere
});

const reduce = (played: Game, action: GameAction): Game =>
  isClaim(action) && not(claimIsOpen(played)) ? played : changed(played, whatAnActionDoes(played, action));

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

const beforeTheLastMove = (played: Game): Placement => placementAfter(played.moves.slice(0, -1));

const piecesMovedHere = (played: Game): readonly Move[] => maybe(played.movedHere)
  .map(move => placement.everyPieceMoved(beforeTheLastMove(played), move))
  .orElse([]);

const takingSaid = (before: Placement, move: Move): string =>
  placement.pieceOn(before, move.to).map(({kind}) => `, taking a ${kind}`)
    .or(() => placement.takenInPassing(before, move).map(() => ', taking a pawn in passing'))
    .orElse('');

const becomingSaid = ({becomes}: Move): string => maybe(becomes).map(kind => `, becoming a ${kind}`).orElse('');

const castlingSaid = ({side, wing}: Castle): string => `${pieces.sideNamed(side)} castles on the ${wing}’s side`;

const moveSaid = (before: Placement, move: Move): Maybe<string> => placement.castleMadeBy(before, move)
  .map(castlingSaid)
  .or(() => placement.pieceOn(before, move.from).map(({side, kind}) => [
    `${pieces.sideNamed(side)} ${kind}, ${move.from} to ${move.to}`, takingSaid(before, move), becomingSaid(move)
  ].join('')));

const pieceSaid = (played: Game, square: Square): string => placement.pieceOn(placementOf(played), square)
  .map(({side, kind}) => `${pieces.sideNamed(side)} ${kind}, ${square}`)
  .orElse(square);

const moveHeard = (played: Game, said: string): string => lastMove(played)
  .mBind(move => moveSaid(beforeTheLastMove(played), move))
  .map(theMove => `${theMove}. ${said}`)
  .orElse(said);

const heardOf = (played: Game, said: string): string => unions.caseOf(played.lastHappening, 'type', {
  started: (): string => said,
  pickedUp: ({square}): string => `${pieceSaid(played, square)}, picked up`,
  letGo: ({square}): string => `${pieceSaid(played, square)}, let go`,
  moved: (): string => moveHeard(played, said),
  turnedAway: ({square, refusal}): string => `${pieceSaid(played, square)}. ${arbiter.reasonFor(refusal)}`,
  reasonCleared: (): string => '',
  ended: (): string => said
});

const movedWithDetailsHidden = ({lastHappening}: Game): boolean => unions.someCaseOf(lastHappening, 'type', {
  moved: ({detailsHidden = false}): boolean => detailsHidden
}).orElse(false);

const reason = ({lastHappening}: Game): string => unions.someCaseOf(lastHappening, 'type', {
  turnedAway: ({refusal}): string => arbiter.reasonFor(refusal)
}).orElse('');

const asItStood = (played: Game, {upTo, steppedForward}: GoneBack): Game => {
  const moves = played.moves.slice(0, upTo);
  return {...played, moves, movedHere: steppedForward ? moves[moves.length - 1] : undefined};
};

const read = (played: Game, goneBack?: GoneBack): Reading => {
  const shown = maybe(goneBack).map(to => asItStood(played, to)).orElse(played);
  const standing = standingOf(shown);
  const {placed, turn: side} = standing;
  const ending = endingOf(played);
  const over = ending.map(() => true).orElse(false);
  const winner = ending.mBind(endings.winner);
  const gameStanding: GameStanding = {...standing, over};
  const movedHere = piecesMovedHere(shown);
  const attackedKing = check.kingUnderAttack(placed, side);
  const checkSaid = attackedKing.map(() => 'Check. ').orElse('');
  const said = ending.map(endings.said).orElse(`${checkSaid}${pieces.sideNamed(side)} to move`);
  const canClaimADraw = claimIsOpen(played);
  const claimSaid = canClaimADraw
    ? 'This position has come up three times. Either player can claim a draw from the Game menu.'
    : '';
  return {
    hasEnded: () => over,
    isToMove: asked => not(over) && asked === side,
    isWonBy: asked => winner.map(won => won === asked).orElse(false),
    isDrawn: () => over && winner.map(() => false).orElse(true),
    said: () => said,
    heard: () => heardOf(shown, canClaimADraw ? `${said}. ${claimSaid}` : said),
    canClaimADraw: () => canClaimADraw,
    claimSaid: () => claimSaid,
    claimCameWithDetailsHidden: () => canClaimADraw && movedWithDetailsHidden(shown),
    on: square => {
      const onTheSquare = placement.on(placed, square);
      const offer = maybe(played.picked).map(from => offerFor(gameStanding, {from, to: square})).orElse('none');
      const promotes = offer !== 'none'
        && maybe(played.picked).map(from => arbiter.promotes(placed, {from, to: square})).orElse(false);
      const isInCheck = attackedKing.map(king => king === square).orElse(false);
      return {
        named: () => [
          onTheSquare.named(),
          played.picked === square ? ', picked up' : '',
          isInCheck ? ', in check' : '',
          offerSaid[offer]
        ].join(''),
        whenOccupied: onTheSquare.whenOccupied,
        offer: () => offer,
        promotes: () => promotes,
        isInCheck: () => isInCheck,
        cameFrom: () => maybe(movedHere.find(({to}) => to === square)).map(({from}) => from)
      };
    }
  };
};

export const game = {
  start, reduce, placement: placementOf, read, pressed, turn, reason,
  placeMoved, became, letGo, resigned, drawAgreed, drawClaimed, playedElsewhere,
  comeBackTo
};

import {has, maybe, Maybe, not, nothing} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {Square} from './squares';
import {Piece, pieces, Promoted, Side} from './pieces';
import {Castle} from './castles';
import {Move} from './move';
import {OnASquare, Placement, placement} from './placement';
import {check} from './check';
import {arbiter, GameStanding, Refusal, Standing} from './arbiter';
import {Ending, endings, Players, ToldEnding} from './endings';
import {material} from './material';
import {positions} from './positions';
import {Position} from './fen';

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

type OnTheBoard = OnASquare & {
  offer: () => Offer;
  promotes: () => boolean;
  isInCheck: () => boolean;
  cameFrom: () => Maybe<Square>;
  focusKey: () => string;
  takesTheFocus: () => boolean;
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
  readonly canClaimADraw: () => boolean;
  readonly claimSaid: () => string;
  readonly on: (square: Square) => OnTheBoard;
};

export type Game = {
  readonly place: Square;
  readonly moves: readonly Move[];
  readonly movedHere?: Move;
  readonly picked?: Square;
  readonly promoting?: Move;
  readonly sentTo?: SentFocus;
  readonly ending?: ToldEnding;
  readonly judge?: 'lichess';
  readonly lastHappening: Happening;
};

export type SentFocus = {readonly square: Square; readonly timesTo: Readonly<Partial<Record<Square, number>>>};

export type StillBoard = {readonly position: Position; readonly ended: Maybe<Ending>};

export type SoFar = Pick<Game, 'moves' | 'ending'>;

type Opened = SoFar & Pick<Game, 'judge'>;

export type GoneBack = {readonly upTo: number; readonly steppedForward: boolean};

type PlaceMoved = {readonly type: 'placeMoved'; readonly to: Square};
type PlaceStepped = {readonly type: 'placeStepped'; readonly to: Square};
type Pressed = {readonly type: 'pressed'; readonly square: Square};
type Picked = {readonly type: 'picked'; readonly square: Square};
type Put = {readonly type: 'put'; readonly move: Move};
type Promoting = {readonly type: 'promoting'; readonly move: Move};
type Became = {readonly type: 'became'; readonly kind: Promoted};
type LetGo = {readonly type: 'letGo'};
type TurnedAway = {readonly type: 'turnedAway'; readonly square: Square; readonly refusal: Refusal};
type Ended = {readonly type: 'ended'; readonly ending: ToldEnding};
type PlayedElsewhere = {readonly type: 'playedElsewhere'; readonly soFar: SoFar};
type PlayedOn = {readonly type: 'playedOn'; readonly soFar: SoFar};
type SentBack = {readonly type: 'sentBack'; readonly moves: readonly Move[]; readonly because: string};
type Explained = {readonly type: 'explained'; readonly because: string};
type StandingTold = {readonly type: 'standingTold'};
type Slid = {readonly type: 'slid'};

export type GameAction =
  PlaceMoved | PlaceStepped | Pressed | Became | LetGo | Ended | PlayedElsewhere | PlayedOn | SentBack | Explained
  | StandingTold | Slid;

type Change = Exclude<GameAction, Pressed | Became> | Picked | Put | Promoting | TurnedAway;

const start: Game = {place: 'e2', moves: [], lastHappening: {type: 'started'}};

const change = actions.creatorsOf<GameAction | Change>();

const placeMoved = change('placeMoved');
const placeStepped = change('placeStepped');
const pressed = change('pressed');
const picked = change('picked');
const put = change('put');
const promoting = change('promoting');
const became = change('became');
const letGo = change('letGo');
const turnedAway = change('turnedAway');
const playedElsewhere = change('playedElsewhere');
const playedOn = change('playedOn');
const ended = change('ended');
const explained = change('explained');
const standingTold = change('standingTold');
const slid = change('slid');
const sentBack = change('sentBack');

const comeBackTo = ({moves, ending, judge}: Opened): Game => {
  const place = maybe(moves[moves.length - 1]).map(({to}) => to).orElse(start.place);
  return {...start, place, moves, ending, judge};
};

const broughtTo = ({place, judge, sentTo}: Game, soFar: SoFar): Game =>
  ({...comeBackTo({...soFar, judge}), place, sentTo});

const timesSentTo = (sentTo: Maybe<SentFocus>, square: Square): Maybe<number> =>
  sentTo.mBind(({timesTo}) => maybe(timesTo[square]));

const sendsFocus = ({sentTo}: Game, square: Square): SentFocus => ({
  square,
  timesTo: {
    ...maybe(sentTo).map(({timesTo}) => timesTo).orElse({}),
    [square]: timesSentTo(maybe(sentTo), square).orElse(0) + 1
  }
});

const withNoReason = (played: Game): Game => unions.someCaseOf(played.lastHappening, {
  turnedAway: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}}),
  sentBack: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}}),
  explained: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}})
}).orElse(played);

const takesThePawnBack = (played: Game): Pick<Game, 'place' | 'sentTo'> => maybe(played.promoting)
  .map(({from}): Pick<Game, 'place' | 'sentTo'> => ({place: from, sentTo: sendsFocus(played, from)}))
  .orElse({place: played.place, sentTo: played.sentTo});

const changed = reducers.from<Game, Change>({
  placeMoved: (played, {to}): Game => ({...played, place: to}),
  placeStepped: (played, {to}): Game =>
    to === played.place ? played : {...played, place: to, sentTo: sendsFocus(played, to)},
  slid: (played): Game => ({...played, movedHere: undefined}),
  picked: (played, {square}): Game =>
    ({...played, place: square, picked: square, lastHappening: {type: 'pickedUp', square}}),
  put: (played, {move}): Game => ({
    place: move.to,
    sentTo: played.sentTo,
    moves: [...played.moves, move],
    movedHere: move,
    judge: played.judge,
    lastHappening: {type: 'moved'}
  }),
  promoting: (played, {move}): Game => ({...played, place: move.to, promoting: move}),
  letGo: (played): Game => maybe(played.picked)
    .map((square): Game =>
      ({...played, ...takesThePawnBack(played), picked: undefined, promoting: undefined,
        lastHappening: {type: 'letGo', square}}))
    .orElse(withNoReason(played)),
  turnedAway: (played, {square, refusal}): Game =>
    ({...played, place: square, lastHappening: {type: 'turnedAway', square, refusal}}),
  ended: (played, {ending}): Game =>
    ({...played, picked: undefined, promoting: undefined, ending, lastHappening: {type: 'ended'}}),
  playedElsewhere: (played, {soFar}): Game => ({
    ...broughtTo(played, soFar),
    lastHappening: {type: has(soFar.ending) ? 'ended' : 'moved'}
  }),
  playedOn: (played, {soFar}): Game => ({
    ...broughtTo(played, soFar),
    movedHere: soFar.moves.length > played.moves.length ? soFar.moves[soFar.moves.length - 1] : undefined,
    lastHappening: {type: 'moved'}
  }),
  sentBack: (played, {moves, because}): Game =>
    ({...broughtTo(played, {moves}), lastHappening: {type: 'sentBack', because}}),
  explained: (played, {because}): Game => ({...played, lastHappening: {type: 'explained', because}}),
  standingTold: (played): Game => ({...played, lastHappening: {type: 'standingTold'}})
});

const placementAfter = (moves: readonly Move[]): Placement => moves.reduce(placement.moved, placement.starting);

const placementOf = (played: Game): Placement => placementAfter(played.moves);

const isSameMove = (one: Move, other: Move): boolean =>
  one.from === other.from && one.to === other.to && one.becomes === other.becomes;

const areSameMoves = (some: readonly Move[], others: readonly Move[]): boolean =>
  some.length === others.length && some.every((move, at) => isSameMove(move, others[at]));

const turn = (played: Game): Side => played.moves.length % 2 === 0 ? 'white' : 'black';

const standingOf = (played: Game): Standing =>
  ({placed: placementOf(played), moves: played.moves, turn: turn(played)});

const endingOf = (played: Game): Maybe<Ending> =>
  maybe<Ending>(played.ending)
    .or(() => played.judge === 'lichess' ? nothing() : endings.reachedOnTheBoard(standingOf(played)));

const hasEnded = (played: Game): boolean => endingOf(played).map(() => true).orElse(false);

const hasAMoveLeft = (played: Game): boolean => arbiter.hasAMove(standingOf(played));

const still = (played: Game): StillBoard => ({
  position: {placed: placementOf(played), turn: turn(played), movesPlayed: played.moves.length},
  ended: endingOf(played)
});

const resigned = (played: Game): Ended => ended({ending: {type: 'resigned', side: turn(played)}});
const ranOutOfTime = (played: Game): Ended => {
  const side = turn(played);
  const isDrawn = not(material.canGiveCheckmate(placementOf(played), pieces.otherSide(side)));
  return ended({ending: {type: 'ranOutOfTime', side, isDrawn}});
};
const drawAgreed = (): Ended => ended({ending: {type: 'drawn'}});
const drawClaimed = (): Ended => ended({ending: {type: 'drawClaimed'}});

const sideOn = (placed: Placement, square: Square): Maybe<Side> =>
  placement.pieceOn(placed, square).map(piece => piece.side);

const sameSide = (placed: Placement, one: Square, other: Square): boolean =>
  sideOn(placed, one).and(sideOn(placed, other)).map(([first, second]) => first === second).orElse(false);

const gameStandingOf = (played: Game): GameStanding => ({...standingOf(played), over: hasEnded(played)});

const pressedHolding = (standing: GameStanding, from: Square, square: Square): Change => {
  if (square === from) return letGo();
  if (sameSide(standing.placed, from, square)) return picked({square});
  return arbiter.judge(standing, {from, to: square})
    .either(
      (move): Change => arbiter.promotes(standing.placed, move) ? promoting({move}) : put({move}),
      refusal => turnedAway({square, refusal})
    );
};

const pressedEmptyHanded = (standing: GameStanding, square: Square): Change =>
  arbiter.pickUp(standing, square).either(
    (allowed): Change => sideOn(standing.placed, allowed)
      .map((): Change => picked({square: allowed}))
      .orElse(placeMoved({to: allowed})),
    refusal => turnedAway({square, refusal})
  );

const whatAPressDoes = (played: Game, square: Square): Change => {
  const standing = gameStandingOf(played);
  return maybe(played.picked).either(
    from => pressedHolding(standing, from, square),
    () => pressedEmptyHanded(standing, square)
  );
};

const whatAChoiceDoes = (played: Game, becomes: Promoted): Change =>
  maybe(played.promoting).map((move): Change => put({move: {...move, becomes}})).orElse(letGo());

const claimIsOpen = (played: Game): boolean => not(hasEnded(played)) && positions.timesSeen(played.moves) >= 3;

const isClaim = (action: GameAction): boolean => unions.someCaseOf(action, {
  ended: ({ending}): boolean => unions.someCaseOf(ending, {drawClaimed: (): boolean => true}).orElse(false)
}).orElse(false);

const whatAnActionDoes = (played: Game, action: GameAction): Change => unions.caseOf(action, {
  placeMoved: (moved): Change => moved,
  placeStepped: (stepped): Change => stepped,
  slid: (sliding): Change => sliding,
  pressed: ({square}): Change => whatAPressDoes(played, square),
  became: ({kind}): Change => whatAChoiceDoes(played, kind),
  letGo: (escaped): Change => escaped,
  ended: (ending): Change => ending,
  playedElsewhere: (elsewhere): Change => elsewhere,
  playedOn: (further): Change => further,
  sentBack: (back): Change => back,
  explained: (explaining): Change => explaining,
  standingTold: (telling): Change => telling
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
  .mBind(move => moveSaid(beforeTheLastMove(played), move, voice))
  .map(theMove => `${theMove}. ${voice.standing}`)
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
  const isCheck = attackedKing.map(() => true).orElse(false);
  const checkSaid = isCheck ? 'Check. ' : '';
  const said = ending.map(endings.said).orElse(`${checkSaid}${pieces.sideNamed(side)} to move`);
  const canClaimADraw = claimIsOpen(played);
  const claimSaid = canClaimADraw
    ? 'This position has come up three times. Either player can claim a draw from the Game menu.'
    : '';
  return {
    hasEnded: () => over,
    isToMove: asked => not(over) && asked === side,
    isCheck: () => isCheck,
    isWonBy: asked => winner.map(won => won === asked).orElse(false),
    isDrawn: () => ending.map(endings.isDraw).orElse(false),
    said: () => said,
    endingSaidOf: players => ending.map(reached => endings.saidOf(reached, players)),
    heard: () => heardOf(shown, bySide(canClaimADraw ? `${said}. ${claimSaid}` : said)),
    heardIn: voice => heardOf(shown, voice),
    canClaimADraw: () => canClaimADraw,
    claimSaid: () => claimSaid,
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
        cameFrom: () => maybe(movedHere.find(({to}) => to === square)).map(({from}) => from),
        focusKey: () => timesSentTo(maybe(played.sentTo), square).map(times => `${square} sent ${times}`).orElse(square),
        takesTheFocus: () => maybe(played.sentTo).map(sent => sent.square === square).orElse(false)
      };
    }
  };
};

export const game = {
  areSameMoves,
  start, reduce, placement: placementOf, read, still, hasEnded, pressed, turn, reason,
  placeMoved, placeStepped, became, letGo, resigned, ranOutOfTime, drawAgreed, drawClaimed, playedElsewhere, playedOn,
  sentBack, ended, explained, standingTold, slid, comeBackTo, hasAMoveLeft
};

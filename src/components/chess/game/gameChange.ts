import {has, maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {ToldEnding} from '../endings';
import {Move} from '../move';
import {pieces, Promoted} from '../pieces';
import {material} from '../rules';
import {Square} from '../squares';
import {Game, game, GameRecord} from './game';
import {Released, PlaceMoved, press, PressOutcome} from './press';

type Pressed = {readonly type: 'pressed'; readonly square: Square};
type Became = {readonly type: 'became'; readonly kind: Promoted};
type Ended = {readonly type: 'ended'; readonly ending: ToldEnding};
type PlayedElsewhere = {readonly type: 'playedElsewhere'; readonly record: GameRecord};
type PlayedOn = {readonly type: 'playedOn'; readonly record: GameRecord};
type SentBack = {readonly type: 'sentBack'; readonly moves: readonly Move[]; readonly because: string};
type Explained = {readonly type: 'explained'; readonly because: string};
type StandingTold = {readonly type: 'standingTold'};
type Slid = {readonly type: 'slid'};

export type GameAction =
  PlaceMoved | Pressed | Became | Released | Ended | PlayedElsewhere | PlayedOn | SentBack | Explained | StandingTold
  | Slid;

type Change = Exclude<GameAction, Pressed | Became> | PressOutcome;

const change = actions.creatorsOf<GameAction>();

const placeMoved = change('placeMoved');
const pressed = change('pressed');
const became = change('became');
const released = change('released');
const playedElsewhere = change('playedElsewhere');
const playedOn = change('playedOn');
const ended = change('ended');
const explained = change('explained');
const standingTold = change('standingTold');
const slid = change('slid');
const sentBack = change('sentBack');

const resigned = (played: Game): Ended => ended({ending: {type: 'resigned', side: game.turn(played)}});
const ranOutOfTime = (played: Game): Ended => {
  const side = game.turn(played);
  const isDrawn = not(material.canGiveCheckmate(game.placement(played), pieces.otherSide(side)));
  return ended({ending: {type: 'ranOutOfTime', side, isDrawn}});
};
const drawAgreed = (): Ended => ended({ending: {type: 'drawn'}});
const drawClaimed = (): Ended => ended({ending: {type: 'drawClaimed'}});

const broughtTo = ({place, judge}: Game, record: GameRecord): Game => ({...game.comeBackTo({...record, judge}), place});

const withNoReason = (played: Game): Game => unions.someCaseOf(played.lastHappening, {
  turnedAway: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}}),
  sentBack: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}}),
  explained: (): Game => ({...played, lastHappening: {type: 'reasonCleared'}})
}).orElse(played);

const placeAfterRelease = (played: Game): Square =>
  maybe(played.promoting).map(({from}) => from).orElse(played.place);

const changed = reducers.from<Game, Change>({
  placeMoved: (played, {to}): Game => ({...played, place: to}),
  slid: (played): Game => ({...played, movedHere: undefined}),
  picked: (played, {square}): Game =>
    ({...played, place: square, picked: square, lastHappening: {type: 'pickedUp', square}}),
  moveMade: (played, {move}): Game => ({
    place: move.to,
    moves: [...played.moves, move],
    movedHere: move,
    judge: played.judge,
    lastHappening: {type: 'moved'}
  }),
  lastRankReached: (played, {move}): Game => ({...played, place: move.to, promoting: move}),
  released: (played): Game => maybe(played.picked)
    .map((square): Game =>
      ({...played, place: placeAfterRelease(played), picked: undefined, promoting: undefined,
        lastHappening: {type: 'released', square}}))
    .orElse(withNoReason(played)),
  turnedAway: (played, {square, refusal}): Game =>
    ({...played, place: square, lastHappening: {type: 'turnedAway', square, refusal}}),
  ended: (played, {ending}): Game =>
    ({...played, picked: undefined, promoting: undefined, ending, lastHappening: {type: 'ended'}}),
  playedElsewhere: (played, {record}): Game => ({
    ...broughtTo(played, record),
    lastHappening: {type: has(record.ending) ? 'ended' : 'moved'}
  }),
  playedOn: (played, {record}): Game => ({
    ...broughtTo(played, record),
    movedHere: record.moves.length > played.moves.length ? record.moves[record.moves.length - 1] : undefined,
    lastHappening: {type: 'moved'}
  }),
  sentBack: (played, {moves, because}): Game =>
    ({...broughtTo(played, {moves}), lastHappening: {type: 'sentBack', because}}),
  explained: (played, {because}): Game => ({...played, lastHappening: {type: 'explained', because}}),
  standingTold: (played): Game => ({...played, lastHappening: {type: 'standingTold'}})
});

const isClaim = (action: GameAction): boolean => unions.someCaseOf(action, {
  ended: ({ending}): boolean => unions.someCaseOf(ending, {drawClaimed: (): boolean => true}).orElse(false)
}).orElse(false);

const actionChange = (played: Game, action: GameAction): Change => unions.caseOf(action, {
  placeMoved: (moved): Change => moved,
  slid: (sliding): Change => sliding,
  pressed: ({square}): Change => press.outcome(played, square),
  became: ({kind}): Change => press.promotion(played, kind),
  released: (escaped): Change => escaped,
  ended: (ending): Change => ending,
  playedElsewhere: (elsewhere): Change => elsewhere,
  playedOn: (further): Change => further,
  sentBack: (back): Change => back,
  explained: (explaining): Change => explaining,
  standingTold: (telling): Change => telling
});

const reduce = (played: Game, action: GameAction): Game =>
  isClaim(action) && not(game.canClaimDraw(played)) ? played : changed(played, actionChange(played, action));

export const gameChange = {
  reduce, placeMoved, pressed, became, released, slid, resigned, ranOutOfTime, drawAgreed, drawClaimed, ended,
  playedElsewhere, playedOn, sentBack, explained, standingTold
};

import {has, maybe, not} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {gameState} from '../rules';
import {Square} from '../squares';
import {Game, game, GameRecord} from './game';
import {GameAction, gameActions, PressOutcome} from './gameActions';
import {press} from './press';

type Change = Exclude<GameAction, {readonly type: 'pressed' | 'became'}> | PressOutcome;

const broughtTo = ({place, decider}: Game, record: GameRecord): Game =>
  ({...game.comeBackTo({...record, decider}), place});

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
    decider: played.decider,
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
  isClaim(action) && not(gameState.canClaimDraw(game.state(played)))
    ? played
    : changed(played, actionChange(played, action));

export const gameChange = {
  reduce,
  placeMoved: gameActions.placeMoved,
  pressed: gameActions.pressed,
  became: gameActions.became,
  released: gameActions.released,
  slid: gameActions.slid,
  resigned: gameActions.resigned,
  ranOutOfTime: gameActions.ranOutOfTime,
  drawAgreed: gameActions.drawAgreed,
  drawClaimed: gameActions.drawClaimed,
  ended: gameActions.ended,
  playedElsewhere: gameActions.playedElsewhere,
  playedOn: gameActions.playedOn,
  sentBack: gameActions.sentBack,
  explained: gameActions.explained,
  standingTold: gameActions.standingTold
};

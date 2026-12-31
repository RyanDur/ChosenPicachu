import {has, maybe, not, Result} from '@ryandur/sand';
import {Listener} from '@components/store';
import {Move} from '@components/chess';
import {game, gameChange, GameAction, GameRecord} from '@components/chess/game';
import {GameActionFailure} from '@components/lichess';
import {drawRequests} from './drawRequests';
import {moveFailures} from './moveFailures';
import {OpenGame, openGame} from './openGame';
import {Followed, NotPlayed, OpenGameAction, openGameChange} from './openGameChange';

export type MoveSender = (move: Move) => Result.Async<void, GameActionFailure>;

const withMoveOut = ({played: {moves: after}}: OpenGame, open: OpenGame): OpenGame => {
  const {moves} = open.played;
  return moves.length > after.length ? {...open, out: {move: moves[moves.length - 1], after}} : open;
};

const after = (open: OpenGame, action: GameAction): OpenGame => withMoveOut(open, openGame.after(open, action));

const endedInPlace = (open: OpenGame, {ending}: GameRecord): OpenGame => has(open.played.ending)
  ? open
  : maybe(ending).map(recorded => openGame.after(open, gameChange.ended({ending: recorded}))).orElse(open);

const broughtUpTo = (open: OpenGame, record: GameRecord): OpenGame => {
  const stillOut = not(has(record.ending))
    && maybe(open.out).map(({after}) => game.areSameMoves(after, record.moves)).orElse(false);
  if (stillOut) return open;
  const settled = {...open, out: undefined};
  return game.areSameMoves(open.played.moves, record.moves)
    ? endedInPlace(settled, record)
    : openGame.after(settled, gameChange.playedOn({record}));
};

const openedAt = (open: OpenGame, record: GameRecord): OpenGame => {
  const {place, decider} = open.played;
  return {...open, played: {...game.comeBackTo({...record, decider}), place}};
};

const decidedByLichess = (open: OpenGame): OpenGame => open.played.decider === 'server'
  ? open
  : {...open, played: {...open.played, decider: 'server'}};

const caughtUpWith = (found: OpenGame, record: GameRecord): OpenGame => {
  const open = decidedByLichess(found);
  const isFirst = not(open.hasHeardFromLichess) && open.played.lastHappening.type === 'started';
  const changes = not(game.areSameMoves(open.played.moves, record.moves));
  return {...(isFirst && changes ? openedAt(open, record) : broughtUpTo(open, record)), hasHeardFromLichess: true};
};

const followed = (found: OpenGame, heard: Followed): OpenGame => {
  const {record: {moves}, offered} = heard;
  return drawRequests.heardFrom(found, caughtUpWith(found, drawRequests.endedAsAgreed(found, heard)), {offered, moves});
};

const notPlayed = (open: OpenGame, {out, why}: NotPlayed): OpenGame => open.out === out
  ? {
    ...openGame.after(open, gameChange.sentBack({moves: out.after, because: moveFailures.said(why)})),
    out: undefined
  }
  : open;

const sendsWith = (send?: MoveSender): Listener<OpenGame, OpenGameAction> => (previous, current, dispatch) => {
  const {out} = current();
  maybe(out === previous.out ? undefined : out).and(maybe(send)).map(([sent, sends]) =>
    sends(sent.move).onFailure(why => dispatch(openGameChange.notPlayed({out: sent, why}))));
};

export const gameOnLichess = {after, broughtUpTo, followed, notPlayed, sendsWith};

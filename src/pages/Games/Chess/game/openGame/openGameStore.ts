import {has} from '@ryandur/sand';
import {Reducer, reducers, store, Store} from '@components/store';
import {game, Game, GameAction} from '@components/chess/game';
import {DrawSender, drawRequests} from './drawRequests';
import {GameClock} from './gameClock';
import {GameKeeper, gameKeeping} from './gameKeeping';
import {gameOnLichess, MoveSender} from './gameOnLichess';
import {OpenGame, openGame} from './openGame';
import {OpenGameAction} from './openGameChange';
import {resignation, ResignationSender} from './resignation';
import {timedGame} from './timedGame';

type PlayedElsewhere = Extract<GameAction, {type: 'playedElsewhere'}>;

type OpenGameOptions = {
  readonly opened: Game;
  readonly isKept: boolean;
  readonly keep: GameKeeper;
  readonly clock?: GameClock;
  readonly now?: () => number;
  readonly plays?: MoveSender;
  readonly resigns?: ResignationSender;
  readonly asksAboutDraw?: DrawSender;
};

export type OpenGameStore = Store<OpenGame, OpenGameAction> & {
  readonly onKept: (listener: () => void) => () => void;
};

const playedInAnotherTab = (open: OpenGame, elsewhere: PlayedElsewhere): OpenGame => {
  const {moves, ending} = elsewhere.record;
  const onlyKept = game.areSameMoves(open.played.moves, moves) && has(ending) === has(open.played.ending);
  return onlyKept ? open : openGame.after(open, elsewhere);
};

const reducedWith = (
  played: Reducer<OpenGame, GameAction>, caughtUp: Reducer<OpenGame, PlayedElsewhere>
): Reducer<OpenGame, OpenGameAction> => reducers.from<OpenGame, OpenGameAction>({
  keepingTold: (open, telling): OpenGame => gameKeeping.told(open, telling),
  placeMoved: (open, playing): OpenGame => played(open, playing),
  slid: (open, playing): OpenGame => played(open, playing),
  pressed: (open, playing): OpenGame => played(open, playing),
  became: (open, playing): OpenGame => played(open, playing),
  released: (open, playing): OpenGame => played(open, playing),
  ended: (open, playing): OpenGame => played(open, playing),
  playedOn: (open, further): OpenGame => openGame.after(open, further),
  sentBack: (open, back): OpenGame => openGame.after(open, back),
  explained: (open, explaining): OpenGame => openGame.after(open, explaining),
  standingTold: (open, telling): OpenGame => openGame.after(open, telling),
  playedElsewhere: (open, elsewhere): OpenGame => caughtUp(open, elsewhere),
  followed: (open, following): OpenGame => gameOnLichess.followed(open, following),
  notPlayed: (open, refused): OpenGame => gameOnLichess.notPlayed(open, refused),
  drawAsked: (open, {asked}): OpenGame => drawRequests.asked(open, asked),
  drawTaken: (open, {asked}): OpenGame => drawRequests.taken(open, asked),
  drawNotTaken: (open, refused): OpenGame => drawRequests.notTaken(open, refused),
  drawUnheard: (open): OpenGame => drawRequests.unheard(open),
  timePassed: (open, {at}): OpenGame => timedGame.readAt(open, at),
  pageHidden: (open, {at}): OpenGame => timedGame.readAt(open, at),
  exited: (open, {at}): OpenGame => timedGame.stoppedAt(open, at),
  entered: (open, {at}): OpenGame => timedGame.resumedAt(open, at),
  timeTold: (open, {left, at}): OpenGame => timedGame.setTo(open, left, at),
  resignationChosen: (open): OpenGame => resignation.chosen(open),
  notResigned: (open, {why}): OpenGame => resignation.notTaken(open, why)
});

const reducedHere = reducedWith(timedGame.after, playedInAnotherTab);

const reducedOnLichess = reducedWith(gameOnLichess.after, (open, {record}) => gameOnLichess.broughtUpTo(open, record));

export const openGameStore = (
  {opened, isKept, keep, plays, resigns, asksAboutDraw, clock, now = Date.now}: OpenGameOptions
): OpenGameStore => {
  const held = store<OpenGame, OpenGameAction>({
    slice: {
      initial: openGame.begun({played: opened, everKept: isKept, clock}),
      reduce: has(plays) ? reducedOnLichess : reducedHere
    },
    middleware: [timedGame.readsClockFirst(now)]
  });
  held.subscribe(gameKeeping.savesWith(keep));
  held.subscribe(gameOnLichess.sendsWith(plays));
  held.subscribe(resignation.sendsWith(resigns));
  held.subscribe(drawRequests.sendsWith(asksAboutDraw));
  return Object.freeze({
    get state() {
      return held.state;
    },
    dispatch: held.dispatch,
    subscribe: held.subscribe,
    onKept: (listener: () => void) => held.subscribe((_previous, _current, _dispatch, action) => {
      if (gameKeeping.succeeded(action)) listener();
    })
  });
};

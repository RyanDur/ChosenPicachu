import {failure, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, gameChange, GameRecord} from '@components/chess/game';
import {GameClock} from '../gameClock';
import {keepFailures} from '../keepFailures';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';

describe('a game this browser has no room for', () => {
  const notKept = () => {
    const open = openGameStore({opened: game.start, isKept: false, keep: () => failure('full')});
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));
    return open;
  };

  const why = 'This browser has no more room, so this game is not kept. You can play on.';

  test('should go on being heard while the player only looks around the board', () => {
    const open = notKept();

    open.dispatch(gameChange.placeMoved({to: 'e5'}));

    expect(keepFailures.heard(open.state, false)).toBe(why);
  });

  test('should not be heard again when the player picks up a piece', () => {
    const open = notKept();

    open.dispatch(gameChange.pressed({square: 'e7'}));

    expect(keepFailures.heard(open.state, false)).toBe('');
  });
});

const keptFrom = (moves: GameRecord['moves'], clock?: GameClock) => {
  const kept = store<readonly GameRecord[], GameRecord>({
    slice: {initial: [], reduce: (all, record) => [...all, record]}
  });
  const open = openGameStore({
    opened: game.comeBackTo({moves}),
    isKept: false,
    clock,
    now: () => 0,
    keep: ({moves: played, ending}) => {
      const record: GameRecord = {moves: played, ending};
      kept.dispatch(record);
      return success(undefined);
    }
  });
  return {open, kept: () => kept.state};
};

describe('a game that ends before its first move', () => {
  test('should not be kept', () => {
    const {open, kept} = keptFrom([]);

    open.dispatch(gameChange.resigned(open.state.played));

    expect(open.state.played.ending).toEqual({type: 'resigned', side: 'white'});
    expect(kept()).toEqual([]);
  });
});

describe('a game whose player runs out of time', () => {
  test('should be kept with how it ended', () => {
    const moves = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}] as const;
    const {open, kept} = keptFrom(moves, {secondsAdded: 0, left: {white: 1000, black: 1000}, readAt: 0});

    open.dispatch(openGameChange.timePassed({at: 1000}));

    expect(kept()).toEqual([{moves, ending: {type: 'ranOutOfTime', side: 'white', isDrawn: false}}]);
  });
});

describe('a pawn that becomes another piece', () => {
  const before = [
    {from: 'a2', to: 'a4'}, {from: 'b7', to: 'b5'}, {from: 'a4', to: 'b5'}, {from: 'a7', to: 'a6'},
    {from: 'b5', to: 'a6'}, {from: 'c8', to: 'b7'}, {from: 'a6', to: 'b7'}, {from: 'b8', to: 'c6'}
  ] as const;

  const promoted = () => {
    const {open, kept} = keptFrom(before);
    open.dispatch(gameChange.pressed({square: 'b7'}));
    open.dispatch(gameChange.pressed({square: 'a8'}));
    open.dispatch(gameChange.became({kind: 'knight'}));
    return {open, kept};
  };

  test('should be kept once the player has chosen the piece', () => {
    const {kept} = promoted();

    expect(kept().map(({moves}) => moves)).toEqual([[...before, {from: 'b7', to: 'a8', becomes: 'knight'}]]);
  });

  test('should count as a move made here', () => {
    const {open} = promoted();

    expect(open.state.movesMadeHere).toBe(1);
  });
});

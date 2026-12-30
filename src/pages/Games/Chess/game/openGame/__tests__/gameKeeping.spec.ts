import {failure, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, gameChange, GameRecord} from '@components/chess/game';
import {keepFailures} from '../keepFailures';
import {openGame} from '../openGame';

describe('a game this browser has no room for', () => {
  const notKept = () => {
    const open = openGame({opened: game.start, isKept: false, keep: () => failure('full')});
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

describe('a game that ends before its first move', () => {
  test('should not be kept', () => {
    const kept = store<readonly GameRecord[], GameRecord>({
      slice: {initial: [], reduce: (all, record) => [...all, record]}
    });
    const open = openGame({
      opened: game.start,
      isKept: false,
      keep: record => {
        kept.dispatch(record);
        return success(undefined);
      }
    });

    open.dispatch(gameChange.resigned(open.state.played));

    expect(open.state.played.ending).toEqual({type: 'resigned', side: 'white'});
    expect(kept.state).toEqual([]);
  });
});

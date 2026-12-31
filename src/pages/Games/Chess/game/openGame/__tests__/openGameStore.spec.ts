import {game, gameChange} from '@components/chess/game';
import {keptRecords} from '../__test_support/keptRecords';
import {openGameStore} from '../openGameStore';

describe('an open game', () => {
  const opened = () => {
    const kept = keptRecords();
    const open = openGameStore({
      opened: game.start,
      isKept: false,
      now: () => 0,
      keep: kept.keep
    });
    return {open, written: kept.moves};
  };

  test('should keep a move made here', () => {
    const {open, written} = opened();

    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));

    expect(written()).toEqual([[{from: 'e2', to: 'e4'}]]);
  });

  test('should not write back a move made in another tab', () => {
    const {open, written} = opened();

    open.dispatch(gameChange.playedElsewhere({record: {moves: [{from: 'e2', to: 'e4'}]}}));

    expect(written()).toEqual([]);
  });

  test('should count a move made here', () => {
    const {open} = opened();

    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));

    expect(open.state.movesMadeHere).toBe(1);
  });

  test('should not count a move made in another tab', () => {
    const {open} = opened();
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));

    open.dispatch(gameChange.playedElsewhere({record: {moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]}}));

    expect(open.state.movesMadeHere).toBe(1);
  });

  test('should keep the next move made here after one made in another tab', () => {
    const {open, written} = opened();
    open.dispatch(gameChange.playedElsewhere({record: {moves: [{from: 'e2', to: 'e4'}]}}));

    open.dispatch(gameChange.pressed({square: 'e7'}));
    open.dispatch(gameChange.pressed({square: 'e5'}));

    expect(written()).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });

  test('should not say the last move again when another tab keeps the same moves', () => {
    const {open} = opened();
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));
    const {lastHappening, moves} = open.state.played;

    open.dispatch(gameChange.playedElsewhere({record: {moves: [...moves]}}));

    expect(open.state.played.lastHappening).toBe(lastHappening);
  });
});

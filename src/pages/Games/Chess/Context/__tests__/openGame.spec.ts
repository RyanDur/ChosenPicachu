import {success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, Game} from '../../model';
import {openGame} from '../openGame';

type Moves = Game['moves'];

describe('an open game', () => {
  const opened = () => {
    const written = store<readonly Moves[], Moves>({slice: {initial: [], reduce: (all, moves) => [...all, moves]}});
    const open = openGame({
      opened: game.start,
      isKept: false,
      keep: ({moves}) => {
        written.dispatch(moves);
        return success(undefined);
      }
    });
    return {open, written: () => written.state};
  };

  test('should keep a move made here', () => {
    const {open, written} = opened();

    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));

    expect(written()).toEqual([[{from: 'e2', to: 'e4'}]]);
  });

  test('should not write back a move made in another tab', () => {
    const {open, written} = opened();

    open.dispatch(game.playedElsewhere({moves: [{from: 'e2', to: 'e4'}]}));

    expect(written()).toEqual([]);
  });

  test('should count the moves there were when one was last played here', () => {
    const {open} = opened();

    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));

    expect(open.state.movesWhenLastPlayedHere).toBe(1);
  });

  test('should not count a move made in another tab as played here', () => {
    const {open} = opened();
    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));

    open.dispatch(game.playedElsewhere({moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]}));

    expect(open.state.movesWhenLastPlayedHere).toBe(1);
  });

  test('should keep the next move made here after one made in another tab', () => {
    const {open, written} = opened();
    open.dispatch(game.playedElsewhere({moves: [{from: 'e2', to: 'e4'}]}));

    open.dispatch(game.pressed('e7'));
    open.dispatch(game.pressed('e5'));

    expect(written()).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });
});

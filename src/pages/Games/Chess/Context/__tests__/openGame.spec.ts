import {asyncFailure, asyncSuccess, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, Game} from '../../model';
import {openGame} from '../openGame';
import {openGameChange} from '../openGameChange';

type Moves = Game['moves'];

type Plays = Parameters<typeof openGame>[0]['plays'];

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

  test('should count a move made here', () => {
    const {open} = opened();

    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));

    expect(open.state.movesMadeHere).toBe(1);
  });

  test('should not count a move made in another tab', () => {
    const {open} = opened();
    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));

    open.dispatch(game.playedElsewhere({moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]}));

    expect(open.state.movesMadeHere).toBe(1);
  });

  test('should keep the next move made here after one made in another tab', () => {
    const {open, written} = opened();
    open.dispatch(game.playedElsewhere({moves: [{from: 'e2', to: 'e4'}]}));

    open.dispatch(game.pressed('e7'));
    open.dispatch(game.pressed('e5'));

    expect(written()).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });
});

describe('an open game on Lichess', () => {
  const kingsPawn = {from: 'e2', to: 'e4'} as const;
  const knight = {from: 'g8', to: 'f6'} as const;

  const opened = (plays: Plays = () => asyncSuccess(undefined)) => {
    const written = store<readonly Moves[], Moves>({slice: {initial: [], reduce: (all, moves) => [...all, moves]}});
    const open = openGame({
      opened: game.start,
      isKept: true,
      keep: ({moves}) => {
        written.dispatch(moves);
        return success(undefined);
      },
      plays
    });
    open.dispatch(openGameChange.followed([]));
    open.dispatch(game.pressed('e2'));
    open.dispatch(game.pressed('e4'));
    return {open, written: () => written.state};
  };

  test('should show the move that is out when Lichess sends the moves before it again', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed([]));

    expect(open.state.played.moves).toEqual([kingsPawn]);
  });

  test('should show the move Lichess has in place of the one that is out', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed([{from: 'd2', to: 'd4'}]));

    expect(open.state.played.moves).toEqual([{from: 'd2', to: 'd4'}]);
  });

  test('should not keep a move that is out when another tab has nothing new', () => {
    const {open, written} = opened();

    open.dispatch(game.playedElsewhere({moves: []}));

    expect(written()).toEqual([]);
    expect(open.state.played.moves).toEqual([kingsPawn]);
  });

  test('should show the answer another tab followed', () => {
    const {open} = opened();

    open.dispatch(game.playedElsewhere({moves: [kingsPawn, knight]}));

    expect(open.state.played.moves).toEqual([kingsPawn, knight]);
  });

  test('should count the same when a move is sent back, and one more at the next', async () => {
    const {open} = opened(() => asyncFailure('refused'));
    await vi.waitFor(() => expect(open.state.played.moves).toEqual([]));
    const whenSentBack = open.state.movesMadeHere;

    open.dispatch(game.pressed('d2'));
    open.dispatch(game.pressed('d4'));

    expect([whenSentBack, open.state.movesMadeHere]).toEqual([1, 2]);
  });

  test('should slide the computer’s move into place', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed([kingsPawn, knight]));

    expect(game.read(open.state.played).on('f6').cameFrom().orNull()).toBe('g8');
  });
});

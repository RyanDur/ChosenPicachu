import {asyncFailure, asyncSuccess, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, gameChange, gameReading, Game} from '@components/chess/game';
import {draws} from '../../draws';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';
import {playerChoice} from '../playerChoice';

type GameMoves = Game['moves'];

type MoveSender = Parameters<typeof openGameStore>[0]['plays'];

describe('an open game', () => {
  const opened = () => {
    const written = store<readonly GameMoves[], GameMoves>({
      slice: {initial: [], reduce: (all, moves) => [...all, moves]}
    });
    const open = openGameStore({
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
});

describe('an open game on Lichess', () => {
  const kingsPawn = {from: 'e2', to: 'e4'} as const;
  const knight = {from: 'g8', to: 'f6'} as const;

  const opened = (plays: MoveSender = () => asyncSuccess(undefined)) => {
    const written = store<readonly GameMoves[], GameMoves>({
      slice: {initial: [], reduce: (all, moves) => [...all, moves]}
    });
    const open = openGameStore({
      opened: game.start,
      isKept: true,
      keep: ({moves}) => {
        written.dispatch(moves);
        return success(undefined);
      },
      plays
    });
    open.dispatch(openGameChange.followed({record: {moves: []}}));
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));
    return {open, written: () => written.state};
  };

  test('should show the move that is out when Lichess sends the moves before it again', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed({record: {moves: []}}));

    expect(open.state.played.moves).toEqual([kingsPawn]);
  });

  test('should show the move Lichess has in place of the one that is out', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed({record: {moves: [{from: 'd2', to: 'd4'}]}}));

    expect(open.state.played.moves).toEqual([{from: 'd2', to: 'd4'}]);
  });

  test('should not keep a move that is out when another tab has nothing new', () => {
    const {open, written} = opened();

    open.dispatch(gameChange.playedElsewhere({record: {moves: []}}));

    expect(written()).toEqual([]);
    expect(open.state.played.moves).toEqual([kingsPawn]);
  });

  test('should show the answer another tab followed', () => {
    const {open} = opened();

    open.dispatch(gameChange.playedElsewhere({record: {moves: [kingsPawn, knight]}}));

    expect(open.state.played.moves).toEqual([kingsPawn, knight]);
  });

  test('should count the same when a move is sent back, and one more at the next', async () => {
    const {open} = opened(() => asyncFailure('refused'));
    await vi.waitFor(() => expect(open.state.played.moves).toEqual([]));
    const countAtReturn = open.state.movesMadeHere;

    open.dispatch(gameChange.pressed({square: 'd2'}));
    open.dispatch(gameChange.pressed({square: 'd4'}));

    expect([countAtReturn, open.state.movesMadeHere]).toEqual([1, 2]);
  });

  test('should slide the computer’s move into place', () => {
    const {open} = opened();

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}}));

    expect(gameReading.of(open.state.played).on('f6').cameFrom().orNull()).toBe('g8');
  });
});

describe('a pawn on the last row of an open game on Lichess', () => {
  const before: GameMoves = [
    {from: 'a2', to: 'a4'}, {from: 'b7', to: 'b5'}, {from: 'a4', to: 'b5'}, {from: 'a7', to: 'a6'},
    {from: 'b5', to: 'a6'}, {from: 'c8', to: 'b7'}, {from: 'a6', to: 'b7'}, {from: 'b8', to: 'c6'}
  ];

  test('should still be asked about when Lichess sends the same position again', () => {
    const open = openGameStore({
      opened: game.comeBackTo({moves: before}),
      isKept: true,
      keep: () => success(undefined),
      plays: () => asyncSuccess(undefined)
    });
    open.dispatch(openGameChange.followed({record: {moves: before}}));
    open.dispatch(gameChange.pressed({square: 'b7'}));
    open.dispatch(gameChange.pressed({square: 'a8'}));

    open.dispatch(openGameChange.followed({record: {moves: before}}));

    expect(open.state.played.promoting).toEqual({from: 'b7', to: 'a8'});
  });
});

describe('a decline Lichess did not answer', () => {
  const kingsPawn = {from: 'e2', to: 'e4'} as const;
  const knight = {from: 'g8', to: 'f6'} as const;
  const offered = {by: 'white', isPlayers: false} as const;

  const declinedInSilence = () => {
    const open = openGameStore({
      opened: game.start,
      isKept: false,
      keep: () => success(undefined),
      plays: () => asyncSuccess(undefined)
    });
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));
    open.dispatch(playerChoice.drawAsked({asked: 'declining'}));
    open.dispatch(openGameChange.drawNotTaken({asked: 'declining', why: 'silent'}));
    return open;
  };

  const saidOf = ({state}: ReturnType<typeof openGameStore>) => draws.said(state.draws, state.played.moves, 'iris_mori');

  test('should be the player’s when Lichess sends the game without the offer', () => {
    const open = declinedInSilence();

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}}));

    expect(saidOf(open)).toBe('You declined the draw.');
  });

  test('should not be said of an offer the player’s move turned down', () => {
    const open = declinedInSilence();

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}, offered}));

    expect(saidOf(open)).toBe('');
  });

  test('should not be said when their move and the offer’s end arrive together', () => {
    const open = declinedInSilence();

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}}));

    expect(saidOf(open)).toBe('');
  });

  test('should not be said beside their next offer when a move is taken back', () => {
    const open = declinedInSilence();
    open.dispatch(playerChoice.drawAsked({asked: 'declining'}));
    open.dispatch(openGameChange.drawTaken({asked: 'declining'}));
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}}));
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}, offered}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));

    expect(saidOf(open)).toBe('');
    expect(draws.isOffered(open.state.draws, open.state.played.moves)).toBe(true);
  });

  test('should still be said when Lichess sends the offer once more after taking the decline', () => {
    const open = declinedInSilence();
    open.dispatch(playerChoice.drawAsked({asked: 'declining'}));
    open.dispatch(openGameChange.drawTaken({asked: 'declining'}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));

    expect(saidOf(open)).toBe('You declined the draw.');
  });
});

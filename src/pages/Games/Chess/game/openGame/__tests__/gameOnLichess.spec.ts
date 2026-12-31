import {asyncFailure, asyncSuccess, success} from '@ryandur/sand';
import {game, gameChange, gameReading, Game} from '@components/chess/game';
import {keptRecords} from '../__test_support/keptRecords';
import {MoveSender} from '../gameOnLichess';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';

const kingsPawn = {from: 'e2', to: 'e4'} as const;
const answer = {from: 'e7', to: 'e5'} as const;

const onLichess = () => openGameStore({
  opened: game.start,
  isKept: true,
  now: () => 0,
  keep: () => success(undefined),
  plays: () => asyncSuccess(undefined)
});

describe('the first news of a game from Lichess', () => {
  test('should leave the player on the square they went to', () => {
    const open = onLichess();
    open.dispatch(gameChange.placeMoved({to: 'a8'}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, answer]}}));

    expect(open.state.played.place).toBe('a8');
  });

  test('should tell the last move to a player who has picked up a piece', () => {
    const open = onLichess();
    open.dispatch(gameChange.pressed({square: 'e2'}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, answer]}}));

    expect(open.state.played.lastHappening).toEqual({type: 'moved'});
  });
});

describe('the end of a game on Lichess', () => {
  test('should take back a move Lichess had not played when the game ended', () => {
    const open = onLichess();
    open.dispatch(openGameChange.followed({record: {moves: []}}));
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));

    open.dispatch(openGameChange.followed({record: {moves: [], ending: {type: 'resigned', side: 'black'}}}));

    expect(open.state.played.moves).toEqual([]);
    expect(open.state.played.ending).toEqual({type: 'resigned', side: 'black'});
  });

  test('should stay an agreed draw when Lichess sends the ended game again', () => {
    const open = onLichess();
    const offered = {by: 'white', isPlayers: false} as const;
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn], ending: {type: 'drawnWithNoReason'}}, offered}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn], ending: {type: 'drawnWithNoReason'}}}));

    expect(open.state.played.ending).toEqual({type: 'drawn'});
  });
});

describe('an open game on Lichess', () => {
  const knight = {from: 'g8', to: 'f6'} as const;

  const opened = (plays: MoveSender = () => asyncSuccess(undefined)) => {
    const kept = keptRecords();
    const open = openGameStore({
      opened: game.start,
      isKept: true,
      now: () => 0,
      keep: kept.keep,
      plays
    });
    open.dispatch(openGameChange.followed({record: {moves: []}}));
    open.dispatch(gameChange.pressed({square: 'e2'}));
    open.dispatch(gameChange.pressed({square: 'e4'}));
    return {open, written: kept.moves};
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
  const before: Game['moves'] = [
    {from: 'a2', to: 'a4'}, {from: 'b7', to: 'b5'}, {from: 'a4', to: 'b5'}, {from: 'a7', to: 'a6'},
    {from: 'b5', to: 'a6'}, {from: 'c8', to: 'b7'}, {from: 'a6', to: 'b7'}, {from: 'b8', to: 'c6'}
  ];

  test('should still be asked about when Lichess sends the same position again', () => {
    const open = openGameStore({
      opened: game.comeBackTo({moves: before}),
      isKept: true,
      now: () => 0,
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

import {asyncSuccess, success} from '@ryandur/sand';
import {game, gameChange} from '@components/chess/game';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';

const kingsPawn = {from: 'e2', to: 'e4'} as const;
const answer = {from: 'e7', to: 'e5'} as const;

const onLichess = () => openGameStore({
  opened: game.start,
  isKept: true,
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

import {asyncSuccess, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, gameChange} from '@components/chess/game';
import {DrawRequest, draws} from '../../draws';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';
import {playerAction} from '../playerAction';

describe('a draw the player offers on Lichess', () => {
  const moves = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}] as const;

  const offering = () => {
    const sent = store<readonly DrawRequest[], DrawRequest>({
      slice: {initial: [], reduce: (all, asked) => [...all, asked]}
    });
    const open = openGameStore({
      opened: game.start,
      isKept: true,
      now: () => 0,
      keep: () => success(undefined),
      plays: () => asyncSuccess(undefined),
      asksAboutDraw: asked => {
        sent.dispatch(asked);
        return asyncSuccess(undefined);
      }
    });
    open.dispatch(openGameChange.followed({record: {moves}}));
    open.dispatch(playerAction.drawAsked({asked: 'offering'}));
    return {open, sent: () => sent.state};
  };

  test('should be sent once when the player goes on before Lichess answers', () => {
    const {open, sent} = offering();

    open.dispatch(gameChange.pressed({square: 'd2'}));

    expect(sent()).toEqual(['offering']);
  });

  test('should not be said to have failed once Lichess shows it', () => {
    const {open} = offering();
    open.dispatch(openGameChange.followed({record: {moves}, offered: {by: 'white', isPlayers: true}}));

    open.dispatch(openGameChange.drawNotTaken({asked: 'offering', why: 'silent'}));

    expect(open.state.played.lastHappening).toEqual({type: 'standingTold'});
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
      now: () => 0,
      keep: () => success(undefined),
      plays: () => asyncSuccess(undefined)
    });
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));
    open.dispatch(playerAction.drawAsked({asked: 'declining'}));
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
    open.dispatch(playerAction.drawAsked({asked: 'declining'}));
    open.dispatch(openGameChange.drawTaken({asked: 'declining'}));
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}}));
    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn, knight]}, offered}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));

    expect(saidOf(open)).toBe('');
    expect(draws.isOffered(open.state.draws, open.state.played.moves)).toBe(true);
  });

  test('should still be said when Lichess sends the offer once more after taking the decline', () => {
    const open = declinedInSilence();
    open.dispatch(playerAction.drawAsked({asked: 'declining'}));
    open.dispatch(openGameChange.drawTaken({asked: 'declining'}));

    open.dispatch(openGameChange.followed({record: {moves: [kingsPawn]}, offered}));

    expect(saidOf(open)).toBe('You declined the draw.');
  });
});

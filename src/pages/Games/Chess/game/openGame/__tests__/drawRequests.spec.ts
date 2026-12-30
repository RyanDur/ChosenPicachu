import {asyncSuccess, success} from '@ryandur/sand';
import {store} from '@components/store';
import {game, gameChange} from '@components/chess/game';
import {DrawRequest} from '../../draws';
import {openGameStore} from '../openGameStore';
import {openGameChange} from '../openGameChange';
import {playerChoice} from '../playerChoice';

describe('a draw the player offers on Lichess', () => {
  const moves = [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}] as const;

  const offering = () => {
    const sent = store<readonly DrawRequest[], DrawRequest>({
      slice: {initial: [], reduce: (all, asked) => [...all, asked]}
    });
    const open = openGameStore({
      opened: game.start,
      isKept: true,
      keep: () => success(undefined),
      plays: () => asyncSuccess(undefined),
      asksAboutDraw: asked => {
        sent.dispatch(asked);
        return asyncSuccess(undefined);
      }
    });
    open.dispatch(openGameChange.followed({record: {moves}}));
    open.dispatch(playerChoice.drawAsked({asked: 'offering'}));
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

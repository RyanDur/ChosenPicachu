import {game} from '@components/chess';
import {draws} from '../../draws';
import {notKept} from '../notKept';
import {OpenGame} from '../openGame';

const removedElsewhere: OpenGame = {
  played: game.start, isResigning: false, draws: draws.none, hasHeardFromLichess: false, movesMadeHere: 0,
  notKept: 'removed', newlyNotKept: true, everKept: true
};

describe('what an open game says about not being kept', () => {
  test('should say nothing when the game was removed', () => {
    expect(notKept.said(removedElsewhere, false)).toBe('');
  });

  test('should tell a screen reader nothing when the game was removed', () => {
    expect(notKept.heard(removedElsewhere, false)).toBe('');
  });
});

import {sittings} from '../sittings';

const first = sittings.atFirst('visit-1');

describe('the new game a visit to the board sits down to', () => {
  test('should be a new game when the player sits down again', () => {
    expect(sittings.reduce(first, sittings.satDown('visit-2')).newGameId).not.toBe(first.newGameId);
  });

  test('should be the same game while the player stays seated', () => {
    expect(sittings.reduce(first, sittings.stayedSeated({visit: 'visit-2'})).newGameId).toBe(first.newGameId);
  });
});

import {refusals} from '../refusals';

describe('the reason for a refusal', () => {
  test('should say that a piece is White’s on Black’s move', () => {
    expect(refusals.reasonFor({type: 'otherSidesPiece', side: 'white'}))
      .toBe('That piece is White’s, and it is Black’s move.');
  });

  test('should say that a piece is Black’s on White’s move', () => {
    expect(refusals.reasonFor({type: 'otherSidesPiece', side: 'black'}))
      .toBe('That piece is Black’s, and it is White’s move.');
  });

  test('should say that no piece can move once the game is over', () => {
    expect(refusals.reasonFor({type: 'gameOver'})).toBe('The game is over, so no piece can move.');
  });
});

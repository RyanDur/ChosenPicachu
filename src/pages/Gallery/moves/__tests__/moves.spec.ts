import {moves} from '../moves';

const first = moves.atFirst('page-1');

describe('the times the reader has moved through the gallery', () => {
  test('should count a move to another page', () => {
    expect(moves.reduce(first, moves.visited({locationKey: 'page-2', moved: true})).count).toBe(1);
  });

  test('should not count a page that replaced the last', () => {
    expect(moves.reduce(first, moves.visited({locationKey: 'page-2', moved: false})).count).toBe(0);
  });

  test('should not count the same page again', () => {
    expect(moves.reduce(first, moves.visited({locationKey: 'page-1', moved: true})).count).toBe(0);
  });
});

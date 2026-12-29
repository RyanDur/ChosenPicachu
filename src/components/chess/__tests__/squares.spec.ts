import {Square, squares} from '../squares';

const alongTheTopRow: readonly Square[] = ['a1', 'a2', 'a3'];
const downTheLeftColumn: readonly Square[] = ['a1', 'b1', 'c1'];

describe('the squares of the board', () => {
  test('should run a to h down the board and 1 to 8 across it, white’s side at the left', () => {
    expect(squares.inOrder.slice(0, 9)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'b1']);
  });

  test('should list a rank’s squares from a to h', () => {
    expect(squares.onRank(2)).toEqual(['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2']);
  });

  test('should hold sixty-four, ending on h8', () => {
    expect([squares.inOrder.length, squares.inOrder[63]]).toEqual([64, 'h8']);
  });

  test('should make a1 dark', () => {
    expect(squares.shadeOf('a1')).toBe('dark');
  });

  test('should make h1, at the bottom left, light', () => {
    expect(squares.shadeOf('h1')).toBe('light');
  });

  test('should turn light and dark in turn along a row', () => {
    expect(alongTheTopRow.map(squares.shadeOf)).toEqual(['dark', 'light', 'dark']);
  });

  test('should turn light and dark in turn down a column', () => {
    expect(downTheLeftColumn.map(squares.shadeOf)).toEqual(['dark', 'light', 'dark']);
  });

  test('should step right to the next rank', () => {
    expect(squares.stepped('e2', 'right')).toBe('e3');
  });

  test('should step left to the rank before', () => {
    expect(squares.stepped('e2', 'left')).toBe('e1');
  });

  test('should step up to the file before', () => {
    expect(squares.stepped('e2', 'up')).toBe('d2');
  });

  test('should step down to the next file', () => {
    expect(squares.stepped('e2', 'down')).toBe('f2');
  });

  test('should stay at the left edge when stepping left', () => {
    expect(squares.stepped('c1', 'left')).toBe('c1');
  });

  test('should stay at the right edge when stepping right', () => {
    expect(squares.stepped('c8', 'right')).toBe('c8');
  });

  test('should stay at the top edge when stepping up', () => {
    expect(squares.stepped('a5', 'up')).toBe('a5');
  });

  test('should stay at the bottom edge when stepping down', () => {
    expect(squares.stepped('h5', 'down')).toBe('h5');
  });

  test('should count the rows and columns back from where a piece landed to where it left', () => {
    expect(squares.distanceBack('e2', 'c5')).toEqual({row: 2, column: -3});
  });
});

describe('the line of squares from a square', () => {
  test('should run in order to the edge of the board', () => {
    expect(squares.lineFrom('e4', 'right')).toEqual(['e5', 'e6', 'e7', 'e8']);
  });

  test('should have no squares at the edge', () => {
    expect(squares.lineFrom('a4', 'up')).toEqual([]);
  });

  test('should run along a diagonal to the edge of the board', () => {
    expect(squares.lineFrom('c1', 'downRight')).toEqual(['d2', 'e3', 'f4', 'g5', 'h6']);
  });

  test('should not carry a diagonal past the edge onto the next row', () => {
    expect(squares.lineFrom('c8', 'downRight')).toEqual([]);
  });
});

import {arrowSteps} from '../arrowSteps';

const boardWith = (atTheBottom: string): HTMLElement => {
  const board = document.createElement('fieldset');
  board.style.setProperty('--at-the-bottom', atTheBottom);
  document.body.append(board);
  return board;
};

const boardOnItsSide = (): HTMLElement => boardWith('');

const boardUpright = (): HTMLElement => boardWith('white');

const boardFromBlack = (): HTMLElement => boardWith('black');

const stepFrom = (board: HTMLElement, key: string): string =>
  arrowSteps.on(board, key).map((step): string => step).orElse('no step');

describe('where an arrow key goes on the board', () => {
  afterEach(() => document.body.replaceChildren());

  test('should go up to the file before while White sits at the left', () => {
    expect(stepFrom(boardOnItsSide(), 'ArrowUp')).toBe('up');
  });

  test('should go up to the next rank while White sits at the bottom', () => {
    expect(stepFrom(boardUpright(), 'ArrowUp')).toBe('right');
  });

  test('should go down to the rank before while White sits at the bottom', () => {
    expect(stepFrom(boardUpright(), 'ArrowDown')).toBe('left');
  });

  test('should go right to the next file while White sits at the bottom', () => {
    expect(stepFrom(boardUpright(), 'ArrowRight')).toBe('down');
  });

  test('should go left to the file before while White sits at the bottom', () => {
    expect(stepFrom(boardUpright(), 'ArrowLeft')).toBe('up');
  });

  test('should go up to the rank before while Black sits at the bottom', () => {
    expect(stepFrom(boardFromBlack(), 'ArrowUp')).toBe('left');
  });

  test('should go down to the next rank while Black sits at the bottom', () => {
    expect(stepFrom(boardFromBlack(), 'ArrowDown')).toBe('right');
  });

  test('should go right to the file before while Black sits at the bottom', () => {
    expect(stepFrom(boardFromBlack(), 'ArrowRight')).toBe('up');
  });

  test('should go left to the next file while Black sits at the bottom', () => {
    expect(stepFrom(boardFromBlack(), 'ArrowLeft')).toBe('down');
  });

  test('should leave any other key alone', () => {
    expect(stepFrom(boardUpright(), 'Enter')).toBe('no step');
  });
});

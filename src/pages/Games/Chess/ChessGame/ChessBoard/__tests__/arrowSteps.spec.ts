import {Step} from '@components/chess';
import {ModifierKeys} from '@components/modifierKeys';
import {arrowSteps} from '../arrowSteps';

const boardWith = (bottomSide: string): HTMLElement => {
  const board = document.createElement('fieldset');
  board.style.setProperty('--at-the-bottom', bottomSide);
  document.body.append(board);
  return board;
};

const boardOnItsSide = (): HTMLElement => boardWith('');

const boardUpright = (): HTMLElement => boardWith('white');

const boardFromBlack = (): HTMLElement => boardWith('black');

const alone: ModifierKeys = {altKey: false, metaKey: false, ctrlKey: false};

const stepsFrom = (board: HTMLElement, key: string, held: Partial<ModifierKeys> = {}): readonly Step[] => {
  const steps: Step[] = [];
  arrowSteps.on(board, {...alone, ...held, key}).whenStepped(step => steps.push(step));
  return steps;
};

describe('where an arrow key goes on the board', () => {
  afterEach(() => document.body.replaceChildren());

  test('should go up to the file before while White sits at the left', () => {
    expect(stepsFrom(boardOnItsSide(), 'ArrowUp')).toEqual(['up']);
  });

  test('should go up to the next rank while White sits at the bottom', () => {
    expect(stepsFrom(boardUpright(), 'ArrowUp')).toEqual(['right']);
  });

  test('should go down to the rank before while White sits at the bottom', () => {
    expect(stepsFrom(boardUpright(), 'ArrowDown')).toEqual(['left']);
  });

  test('should go right to the next file while White sits at the bottom', () => {
    expect(stepsFrom(boardUpright(), 'ArrowRight')).toEqual(['down']);
  });

  test('should go left to the file before while White sits at the bottom', () => {
    expect(stepsFrom(boardUpright(), 'ArrowLeft')).toEqual(['up']);
  });

  test('should go up to the rank before while Black sits at the bottom', () => {
    expect(stepsFrom(boardFromBlack(), 'ArrowUp')).toEqual(['left']);
  });

  test('should go down to the next rank while Black sits at the bottom', () => {
    expect(stepsFrom(boardFromBlack(), 'ArrowDown')).toEqual(['right']);
  });

  test('should go right to the file before while Black sits at the bottom', () => {
    expect(stepsFrom(boardFromBlack(), 'ArrowRight')).toEqual(['up']);
  });

  test('should go left to the next file while Black sits at the bottom', () => {
    expect(stepsFrom(boardFromBlack(), 'ArrowLeft')).toEqual(['down']);
  });

  test('should leave any other key alone', () => {
    expect(stepsFrom(boardUpright(), 'Enter')).toEqual([]);
  });

  test('should leave an arrow alone while a browser shortcut holds it', () => {
    expect(stepsFrom(boardUpright(), 'ArrowLeft', {altKey: true})).toEqual([]);
  });
});

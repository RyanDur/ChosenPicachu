import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HeldTable} from './HeldTable';

const mouse = 1;
const arrived = ['lookback', 'trades', 'buys'];

type Redrawing = {readonly redrawn: (order: readonly string[]) => void};

const shown = (order: readonly string[] = arrived): Redrawing => {
  const {rerender} = render(<HeldTable order={order}/>);
  return {redrawn: next => rerender(<HeldTable order={next}/>)};
};

const resizeButton = (column: string): HTMLElement => screen.getByRole('button', {name: new RegExp(`^resize ${column}`)});

const header = (column: string): HTMLElement => screen.getByRole('columnheader', {name: column});

export const heldHandles = {
  shown,
  hold: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: resizeButton(column)});
  },
  holdHeader: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: header(column)});
  },
  moveByKey: async (column: string): Promise<void> => {
    header(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  moveTold: (): HTMLElement => screen.getByRole('status', {name: 'move told'}),
  pointerLost: (column: string): void => resizeButton(column).releasePointerCapture(mouse),
  widenByKey: async (column: string): Promise<void> => {
    resizeButton(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  told: (): HTMLElement => screen.getByRole('status', {name: 'resize told'})
};

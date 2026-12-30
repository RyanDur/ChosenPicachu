import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HeldTable} from './HeldTable';

const mouse = 1;
const arrived = ['lookback', 'trades', 'buys'];

type RedrawnTable = {readonly redrawn: (order: readonly string[]) => void};

const shown = (): RedrawnTable => {
  const {rerender} = render(<HeldTable order={arrived}/>);
  return {redrawn: order => rerender(<HeldTable order={order}/>)};
};

const resizeButton = (column: string): HTMLElement => screen.getByRole('button', {name: new RegExp(`^resize ${column}`)});

export const heldHandles = {
  shown,
  hold: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: resizeButton(column)});
  },
  pointerLost: (column: string): void => resizeButton(column).releasePointerCapture(mouse),
  widenByKey: async (column: string): Promise<void> => {
    resizeButton(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  told: (): HTMLElement => screen.getByRole('status', {name: 'resize told'})
};

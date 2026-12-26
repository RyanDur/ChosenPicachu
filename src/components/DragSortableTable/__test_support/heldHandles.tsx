import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {HeldTable} from './HeldTable';

const mouse = 1;
const arrived = ['lookback', 'trades', 'buys'];
const resizeButton = (column: string): HTMLElement => screen.getByRole('button', {name: new RegExp(`^resize ${column}`)});

export const heldHandles = {
  shown: (): {readonly redrawn: (order: readonly string[], reporting: readonly string[]) => void} => {
    const {rerender} = render(<HeldTable order={arrived} reporting={[]}/>);
    return {redrawn: (order, reporting) => rerender(<HeldTable order={order} reporting={reporting}/>)};
  },
  arrived,
  hold: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: resizeButton(column)});
  },
  pointerLost: (column: string): void => resizeButton(column).releasePointerCapture(mouse),
  widenByKey: async (column: string): Promise<void> => {
    resizeButton(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  resizeButton,
  told: (): HTMLElement => screen.getByRole('status', {name: 'resize told'})
};

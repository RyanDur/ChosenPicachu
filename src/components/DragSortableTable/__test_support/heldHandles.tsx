import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ColumnWidths} from '@components/DragSortableTable/model';
import {HeldTable} from './HeldTable';
import {columnShares} from './shares';

const mouse = 1;
const arrived = ['lookback', 'trades', 'buys'];
type Redrawing = {
  readonly redrawn: (order: readonly string[], reporting: readonly string[], linked?: ColumnWidths) => void;
};

const aLink = columnShares(40, 10);

const shownWith = (shownLink?: ColumnWidths): Redrawing => {
  const {rerender} = render(<HeldTable order={arrived} reporting={[]} linked={shownLink}/>);
  return {
    redrawn: (order, reporting, linked = shownLink) =>
      rerender(<HeldTable order={order} reporting={reporting} linked={linked}/>)
  };
};

const tabTo = async (button: HTMLElement, stopsLeft: number): Promise<void> => {
  await userEvent.tab();
  if (button.ownerDocument.activeElement !== button && stopsLeft > 1) await tabTo(button, stopsLeft - 1);
};

const resizeButton = (column: string): HTMLElement => screen.getByRole('button', {name: new RegExp(`^resize ${column}`)});

export const heldHandles = {
  shown: (): Redrawing => shownWith(aLink),
  shownWithoutALink: (): Redrawing => shownWith(),
  arrived,
  aLink,
  hold: async (column: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: resizeButton(column)});
  },
  pointerLost: (column: string): void => resizeButton(column).releasePointerCapture(mouse),
  reach: async (column: string): Promise<void> => tabTo(resizeButton(column), screen.getAllByRole('button').length),
  widenByKey: async (column: string): Promise<void> => {
    resizeButton(column).focus();
    await userEvent.keyboard('{ArrowRight}');
  },
  resizeButton,
  told: (): HTMLElement => screen.getByRole('status', {name: 'resize told'})
};

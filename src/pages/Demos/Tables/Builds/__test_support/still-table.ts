import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';

const table = (): HTMLElement => screen.getByRole('table');
const textOf = (cell: HTMLElement): string => cell.textContent ?? '';
const columnNames = (): string[] => within(table()).getAllByRole('columnheader').map(textOf);

export const stillTable = {
  columnNames,
  rowNames: (): string[] => within(table()).getAllByRole('rowheader').map(textOf),
  numberAt: (lookback: string, measure: string): string => {
    const cells = maybe(within(table()).getByRole('rowheader', {name: lookback}).closest('tr'))
      .map(row => [...row.cells]).orElse([]);
    return cells.map(textOf)[columnNames().indexOf(measure)] ?? '';
  },
  controls: (): HTMLElement[] => within(table()).queryAllByRole('button')
};

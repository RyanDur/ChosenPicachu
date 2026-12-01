import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';

const tableName = 'Totals by lookback';
const table = (): HTMLElement => screen.getByRole('table', {name: tableName});
const textOf = (cell: HTMLElement): string => cell.textContent ?? '';
const columnNames = (): string[] => within(table()).getAllByRole('columnheader').map(textOf);
const cellsOf = (lookback: string): HTMLElement[] =>
  maybe(within(table()).getByRole('rowheader', {name: lookback}).closest('tr')).map(row => [...row.cells]).orElse([]);

export const stillTable = {
  columnNames,
  rowNames: (): string[] => within(table()).getAllByRole('rowheader').map(textOf),
  found: (): Promise<HTMLElement> => screen.findByRole('table', {name: tableName}),
  numberAt: (lookback: string, measure: string): string => cellsOf(lookback).map(textOf)[columnNames().indexOf(measure)] ?? '',
  numbersOf: (lookback: string): string[] => cellsOf(lookback).slice(1).map(textOf),
  controls: (): HTMLElement[] => within(table()).queryAllByRole('button')
};

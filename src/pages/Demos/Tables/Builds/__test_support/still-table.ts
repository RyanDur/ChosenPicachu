import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';

const tableName = 'Totals by lookback';
const table = (): HTMLElement => screen.getByRole('table', {name: tableName});
const textOf = (cell: HTMLElement): string => cell.textContent ?? '';
const columnNames = (): string[] => within(table()).getAllByRole('columnheader').map(textOf);
const cellsOf = (lookback: string): HTMLElement[] =>
  maybe(within(table()).getByRole('rowheader', {name: lookback}).closest('tr')).map(row => [...row.cells]).orElse([]);
const cellAt = (lookback: string, measure: string): HTMLElement => cellsOf(lookback)[columnNames().indexOf(measure)];

export const stillTable = {
  columnNames,
  rowNames: (): string[] => within(table()).getAllByRole('rowheader').map(textOf),
  found: (): Promise<HTMLElement> => screen.findByRole('table', {name: tableName}),
  regionIn: (holder: HTMLElement): HTMLElement => within(holder).getByRole('region', {name: 'the live table'}),
  cellAt,
  numberAt: (lookback: string, measure: string): string => maybe(cellAt(lookback, measure)).map(textOf).orElse(''),
  numbersOf: (lookback: string): string[] => cellsOf(lookback).slice(1).map(textOf),
  controls: (): HTMLElement[] => within(table()).queryAllByRole('button')
};

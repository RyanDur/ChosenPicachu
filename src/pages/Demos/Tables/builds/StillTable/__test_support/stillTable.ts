import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const tableName = 'Totals by lookback';
const refusal = 'The market didn’t answer. Reload to try again.';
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
  drawn: (): HTMLElement => table(),
  pageTable: (): HTMLElement | null => screen.queryByRole('table', {name: tableName}),
  section: (): HTMLElement => screen.getByRole('region', {name: 'the still table'}),
  liveRegionTable: (): HTMLElement =>
    within(screen.getByRole('region', {name: 'the live table'})).getByRole('table', {name: tableName}),
  everyOne: (): HTMLElement[] => screen.getAllByRole('table', {name: tableName}),
  numbersIn: (drawn: HTMLElement): string[] => within(drawn).getAllByRole('cell').map(textOf),
  findFigure: (name: string | RegExp): Promise<HTMLElement> => screen.findByRole('figure', {name}),
  findLineUnder: (): Promise<HTMLElement> => screen.findByRole('status'),
  lineUnder: (): HTMLElement => screen.getByRole('status'),
  refusal: (): Promise<HTMLElement> => screen.findByText(refusal),
  cellAt,
  press: async (lookback: string, measure: string): Promise<void> => userEvent.click(cellAt(lookback, measure)),
  arrowLeftWithAlt: async (): Promise<void> => {
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
  },
  pressKeys: async (...keys: string[]): Promise<void> => {
    for (const key of keys) {
      await userEvent.keyboard(key);
    }
  },
  tabOn: async (): Promise<void> => userEvent.tab(),
  cellsWithFocus: (): HTMLElement[] => within(table()).getAllByRole('cell').filter(cell => cell.matches(':focus')),
  numberAt: (lookback: string, measure: string): string => maybe(cellAt(lookback, measure)).map(textOf).orElse(''),
  numbersOf: (lookback: string): string[] => cellsOf(lookback).slice(1).map(textOf),
  controls: (): HTMLElement[] => within(table()).queryAllByRole('button')
};

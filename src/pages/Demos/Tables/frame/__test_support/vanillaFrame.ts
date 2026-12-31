import {has} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {environment} from '@transport';
import {Feed} from '@components/market/__test_support';
import tableHtml from '../../builds/WidenedColumnsTable/vanilla/widened-columns-table.html?raw';
import {orderingBoot} from '../vanilla/ordering';
import {MouseButton, mouseButton} from '../../__test_support/mouseButton';
import {sortMenu} from '@components/DragSortableTable/__test_support/sortMenu';
import {tickedCell} from '../../__test_support/tickedCell';

type Stage = {
  readonly feed?: Feed;
};

type MenuChoice = 'ascending' | 'descending' | 'reset';

const header = (name: string): HTMLElement => screen.getByRole('columnheader', {name: new RegExp(name)});
const row = (lookback: string): HTMLElement => screen.getByRole('row', {name: new RegExp(lookback)});
const numberedGrip = (rowNumber: number): HTMLElement => screen.getByRole('button', {name: `move row ${rowNumber}`});
const grip = (lookback: string): HTMLElement => within(row(lookback)).getByRole('button', {name: /move row/});
const cell = (lookback: string, column: string): HTMLElement =>
  within(row(lookback)).getAllByRole('cell')[columnOrder().indexOf(column) - 1];
const columnOrder = (): string[] =>
  screen.getAllByRole('columnheader').map(column => column.getAttribute('aria-label') ?? '');
const press = async (...keys: string[]): Promise<void> => {
  for (const key of keys) {
    await userEvent.keyboard(key);
  }
};

const standAs = (html: string, booted: (document: Document) => void, {feed}: Stage = {}): void => {
  window.__environment = {...environment, tradeFeed: has(feed) ? feed.url : ''};
  document.body.innerHTML = html;
  booted(document);
};

export const vanillaFrame = {
  arrive: (): void => {
    document.body.innerHTML = tableHtml;
  },
  stand: (stage: Stage = {}): void => standAs(tableHtml, orderingBoot.into, stage),
  standAs,
  standWithHeaderUnnamed: (column: string): void => standAs(tableHtml, document => {
    header(column).removeAttribute('data-column');
    orderingBoot.into(document);
  }),
  standWithSortChoiceWorded: (column: string, choice: MenuChoice, words: string): void =>
    standAs(tableHtml.replace(new RegExp(`(popovertarget="sort-${column}"[^>]*value="${choice}">)${choice}`), `$1${words}`), orderingBoot.into),
  table: (): HTMLElement => screen.getByRole('table', {name: 'Live totals by lookback'}),
  controls: (): HTMLElement[] =>
    within(screen.getByRole('table', {name: 'Live totals by lookback'})).queryAllByRole('button', {hidden: true}),
  header,
  row,
  grip,
  cell,
  markOn: (lookback: string, column: string): string => tickedCell.heardIn(cell(lookback, column)),
  numberIn: (lookback: string, column: string): string => tickedCell.numberIn(cell(lookback, column).textContent),
  columnOrder,
  lookbackNames: (): string[] => screen.getAllByRole('rowheader').map(rowHeader => rowHeader.textContent.trim()),
  moveReport: (): HTMLElement => screen.getByRole('status', {name: 'move report'}),
  choose: async (column: string, choice: MenuChoice): Promise<void> => sortMenu.choose(column, choice),
  chooseWorded: async (column: string, words: string): Promise<void> => sortMenu.choose(column, words),
  liftAndLetGo: async (rowNumber: number): Promise<void> => {
    const held = numberedGrip(rowNumber);
    await userEvent.pointer([{keys: '[MouseLeft>]', target: held}, {keys: '[/MouseLeft]', target: held}]);
  },
  pressHeader: async (name: string): Promise<void> => {
    await userEvent.pointer({keys: '[MouseLeft>]', target: header(name)});
  },
  mouseButtonOn: (column: string): MouseButton => mouseButton.on(header(column)),
  mouseButtonOnGrip: (rowNumber: number): MouseButton => mouseButton.on(numberedGrip(rowNumber)),
  pressSortToggle: async (column: string): Promise<void> =>
    mouseButton.on(screen.getByRole('button', {name: `sort ${column}`})).press(),
  pressSortChoice: async (column: string, choice: MenuChoice): Promise<void> =>
    mouseButton.on(await sortMenu.choice(column, choice)).press(),
  focusColumn: (name: string): void => header(name).focus(),
  focusRow: (lookback: string): void => grip(lookback).focus(),
  press,
  moveRowByKey: async (rowNumber: number, key: string): Promise<void> => {
    numberedGrip(rowNumber).focus();
    await press(key);
  },
  moveColumnByKey: async (column: string, key: string): Promise<void> => {
    header(column).focus();
    await press(key);
  }
};

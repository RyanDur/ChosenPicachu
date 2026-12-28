import {is, maybe} from '@ryandur/sand';
import {screen, waitFor, within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';
import userEvent from '@testing-library/user-event';
import {sortableTable} from '@components/DragSortableTable/__test_support';
import {broadcast, Feed} from '@pages/Demos/__test_support/feed';
import {feedIsSubscribed} from '@pages/Demos/__test_support/subscription';
import {sortMenu} from './sortMenu';
import {ticked} from './ticked';
import {untilTheTablesTabRenders} from './patience';

const card = (): HTMLElement => screen.getByRole('region', {name: 'live aggregations'});

const arrived = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'live aggregations'}, untilTheTablesTabRenders);

const rowOf = (lookback: string): HTMLElement => within(card()).getByRole('row', {name: new RegExp(`^${lookback}`)});

const numbersIn = (lookback: string): string[] =>
  sortableTable.texts(rowOf(lookback)).map(text => ticked.numberIn(text ?? ''));

const cellOf = (lookback: string, measure: string): HTMLElement => {
  const measures = within(card()).getAllByRole('columnheader').map(header => header.getAttribute('aria-label'));
  return within(rowOf(lookback)).getAllByRole('cell')[measures.indexOf(measure) - 1];
};

const afterItsFirstTrade = async (feed: Feed, trade: string): Promise<void> => {
  await feedIsSubscribed(feed);
  await arrived();
  broadcast(feed, [trade]);
  await waitFor(() => {
    if (numbersIn('this minute')[1] !== '1') {
      throw new Error('the first trade has not reached this minute');
    }
  });
};

export type Hand = {
  readonly press: () => Promise<void>;
  readonly letGo: () => Promise<void>;
};

export const handOnThe = (target: HTMLElement): Hand => {
  const hand = userEvent.setup();
  return {
    press: async (): Promise<void> => hand.pointer({keys: '[MouseLeft>]', target}),
    letGo: async (): Promise<void> => hand.pointer({keys: '[/MouseLeft]', target})
  };
};

const handOn = (measure: string): Hand =>
  handOnThe(within(card()).getByRole('columnheader', {name: new RegExp(`^${measure}`)}));

const resizeHandle = (measure: string): HTMLElement =>
  within(card()).getByRole('button', {name: new RegExp(`^resize ${measure}`)});

type HeldArrow = {
  readonly letGo: () => Promise<void>;
  readonly tabAway: () => Promise<void>;
};

const holdArrowOnHandle = async (measure: string, {repeats}: {repeats: number}): Promise<HeldArrow> => {
  const hand = userEvent.setup();
  resizeHandle(measure).focus();
  await hand.keyboard(`{ArrowRight>${repeats}}`);
  return {
    letGo: async (): Promise<void> => hand.keyboard('{/ArrowRight}'),
    tabAway: async (): Promise<void> => hand.tab()
  };
};

const handOnGrip = (row: number): Hand => handOnThe(within(card()).getByRole('button', {name: `move row ${row}`}));

const columnsWithAButton = (named: RegExp): (string | null)[] => within(card()).getAllByRole('columnheader')
  .filter(header => is(within(header).queryByRole('button', {name: named})))
  .map(header => header.getAttribute('aria-label'));

export const aggregations = {
  arrived,
  afterItsFirstTrade,
  statusesIn: (exhibit: string): HTMLElement[] =>
    within(screen.getByRole('region', {name: exhibit})).getAllByRole('status'),
  framedBy: async (exhibit: string): Promise<HTMLElement> =>
    within(await screen.findByRole('region', {name: exhibit}, untilTheTablesTabRenders)).getByRole('region', {name: 'live aggregations'}),
  findExhibitTitle: (name: string): Promise<HTMLElement> =>
    screen.findByRole('heading', {name}, untilTheTablesTabRenders),
  card,
  shown: (): HTMLElement | null => screen.queryByRole('region', {name: /^(live aggregations|the still table)$/}),
  header: (measure: string): HTMLElement => within(card()).getByRole('columnheader', {name: new RegExp(`^${measure}`)}),
  rows: (): HTMLElement[] => within(card()).getAllByRole('row'),
  row: rowOf,
  findRow: (lookback: string): Promise<HTMLElement> => within(card()).findByRole('row', {name: new RegExp(`^${lookback}`)}),
  counted: async (trades: number): Promise<HTMLElement[]> => within(card()).findAllByText(String(trades)),
  columns: (): (string | null)[] => within(card()).getAllByRole('columnheader').map(header => header.getAttribute('aria-label')),
  numbersIn,
  spokenIn: (lookback: string, measure: string): string =>
    computeAccessibleName(cellOf(lookback, measure)),
  moveReport: (): HTMLElement => within(card()).getByRole('status', {name: 'move report'}),
  lookbacks: (): (string | null)[] => within(card()).getAllByRole('rowheader').map(header => header.textContent),
  moveColumnByKey: async (measure: string, key: string): Promise<void> => {
    within(card()).getByRole('columnheader', {name: new RegExp(`^${measure}`)}).focus();
    await userEvent.keyboard(key);
  },
  moveRowByKey: async (row: number, keys: string): Promise<void> => {
    within(card()).getByRole('button', {name: `move row ${row}`}).focus();
    await userEvent.keyboard(keys);
  },
  resizeHandle,
  widenByKey: async (measure: string): Promise<void> => {
    within(card()).getByRole('button', {name: `sort ${measure}`}).focus();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
  },
  sharesArrived: async (): Promise<void> => {
    await arrived();
    await within(card()).findByRole('button', {name: /^resize vwap, \d+%$/});
  },
  resizeByKey: async (measure: string, key: string): Promise<void> => {
    resizeHandle(measure).focus();
    await userEvent.keyboard(key);
  },
  holdArrowOnHandle,
  handOn,
  handOnGrip,
  gripIn: (lookback: string): HTMLElement => within(rowOf(lookback)).getByRole('button', {name: /^move row/}),
  columnsWithASortMenu: (): (string | null)[] => columnsWithAButton(/^sort /),
  columnsWithAResizeHandle: (): (string | null)[] => columnsWithAButton(/^resize /),
  told: (exhibit: string, label: string): string =>
    maybe(within(screen.getByRole('region', {name: exhibit})).getAllByRole('paragraph').find(({textContent}) => maybe(textContent).map(text => text.startsWith(`${label} `)).orElse(false)))
      .map(({textContent}) => String(textContent).slice(label.length + 1)).orElse(''),
  buttons: (): string[] => within(card()).queryAllByRole('button', {hidden: true}).map(button => computeAccessibleName(button)),
  sort: (measure: string, direction: 'ascending' | 'descending'): Promise<void> => sortMenu.choose(measure, direction),
  opensTheSortMenu: sortMenu.opens,
  sortMenuIsOpen: sortMenu.isOpen,
  resetTheSort: (measure: string): Promise<void> => sortMenu.choose(measure, 'reset')
};

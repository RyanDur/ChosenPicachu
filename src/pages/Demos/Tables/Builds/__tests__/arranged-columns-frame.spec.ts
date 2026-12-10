import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {environment} from '@transport';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import arrangedColumnsHtml from '../ArrangedColumnsTable/Vanilla/arranged-columns-table.html?raw';
import {boot} from '../ArrangedColumnsTable/Vanilla/boot';

const stand = (feedUrl = ''): void => {
  window.__environment = {...environment, tradeFeed: feedUrl};
  document.body.innerHTML = arrangedColumnsHtml;
  boot(document);
};

const table = (): HTMLElement => screen.getByRole('table', {name: 'Live totals by lookback'});
const columnOrder = (): (string | null)[] =>
  within(table()).getAllByRole('columnheader').map(header => header.getAttribute('aria-label'));
const cell = (lookback: string, column: string): HTMLElement =>
  within(within(table()).getByRole('row', {name: new RegExp(`^${lookback}`)})).getAllByRole('cell')[columnOrder().indexOf(column) - 1];
const moveColumnByKey = async (column: string, key: string): Promise<void> => {
  within(table()).getByRole('columnheader', {name: column}).focus();
  await userEvent.keyboard(key);
};

describe('the arranged columns frame', () => {
  test('should give no row a grip and no column a menu or a handle', () => {
    stand();

    expect(within(table()).queryAllByRole('button', {hidden: true})).toEqual([]);
  });

  test('should move a column one place to the right on the right arrow, and keep the focus on its header', async () => {
    stand();

    await moveColumnByKey('buys', '{ArrowRight}');

    expect(columnOrder()).toEqual(['lookback', 'trades', 'sells', 'buys', 'volume', 'vwap', 'change']);
    expect(within(table()).getByRole('columnheader', {name: 'buys'})).toHaveFocus();
  });

  test('should say where a moved column landed', async () => {
    stand();

    await moveColumnByKey('buys', '{ArrowRight}');

    expect(screen.getByRole('status', {name: 'move report'})).toHaveTextContent('buys moved to column 4 of 7');
  });

  test('should keep the first column first when the column beside it is moved toward it', async () => {
    stand();

    await moveColumnByKey('trades', '{ArrowLeft}');

    expect(columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should fold each trade into the lookbacks', async () => {
    const feed = await listeningFeed();
    stand(feed.url);
    await feedIsSubscribed(feed);

    broadcast(feed, [tradeFrame(100), tradeFrame(101, 1700000000000 - 120000)]);

    await waitFor(() => expect(cell('session', 'trades')).toHaveTextContent('2'));
    expect(cell('this minute', 'trades')).toHaveTextContent('1');
  });
});

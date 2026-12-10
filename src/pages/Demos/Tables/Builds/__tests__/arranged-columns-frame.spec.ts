import {waitFor, within} from '@testing-library/react';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, hangUpEveryFeed, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {vanillaFrame} from '../../Frame/__test_support';
import arrangedColumnsHtml from '../ArrangedColumnsTable/Vanilla/arranged-columns-table.html?raw';
import {arrangedColumnsBoot} from '../ArrangedColumnsTable/Vanilla/boot';

describe('the arranged columns frame', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should give no row a grip and no column a menu or a handle', () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect(within(vanillaFrame.table()).queryAllByRole('button', {hidden: true})).toEqual([]);
  });

  test('should move a column one place to the right on the right arrow, and keep the focus on its header', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'sells', 'buys', 'volume', 'vwap', 'change']);
    expect(vanillaFrame.header('buys')).toHaveFocus();
  });

  test('should say where a moved column landed', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');

    expect(vanillaFrame.moveReport()).toHaveTextContent('buys moved to column 4 of 7');
  });

  test('should keep the first column first when the column beside it is moved toward it', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('trades', '{ArrowLeft}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should keep the last column last when the column beside it is moved toward it', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('vwap', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should fold each trade into the lookbacks', async () => {
    const feed = await listeningFeed();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await feedIsSubscribed(feed);

    broadcast(feed, [tradeFrame(100), tradeFrame(101, 1700000000000 - 120000)]);

    await waitFor(() => expect(vanillaFrame.cell('session', 'trades')).toHaveTextContent('2'));
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1');
  });
});

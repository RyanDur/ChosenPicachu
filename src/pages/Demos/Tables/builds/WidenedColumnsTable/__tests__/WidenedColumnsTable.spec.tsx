import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {aggregations} from '@pages/Demos/Tables/__test_support';
import {widenedColumnsTable} from '../__test_support/widenedColumnsTable';
import {WidenedColumnsTable} from '..';

const now = 1700000000000;
const fourTrades = [
  feedFrames.trade(50001, now - 30 * 60000, '0.10', 'bought'),
  feedFrames.trade(50002, now - 10 * 60000, '0.25', 'sold'),
  feedFrames.trade(50003, now - 3 * 60000, '0.05', 'bought'),
  feedFrames.trade(50004, now, '0.01', 'bought')
];

describe('part 9’s table', () => {
  test('the fixed lookbacks hold their rows while the stream fills the cells', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at="/" feed={feed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await standInFeed.waitsForASubscriber(feed);
    await aggregations.arrived();
    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
    expect(aggregations.rows()).toHaveLength(6);

    standInFeed.broadcast(feed, fourTrades);

    await waitFor(() => expect(aggregations.numbersIn('this minute')).toEqual(
      ['this minute', '1', '1', '0', '0.01', '$50,004.00', '+$0.00']));
    expect(aggregations.numbersIn('last 5 minutes')).toEqual(
      ['last 5 minutes', '2', '2', '0', '0.06', '$50,003.17', '+$1.00']);
    expect(aggregations.numbersIn('last 15 minutes')).toEqual(
      ['last 15 minutes', '3', '2', '1', '0.31', '$50,002.23', '+$2.00']);
    expect(aggregations.numbersIn('this hour')).toEqual(
      ['this hour', '4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
    expect(aggregations.numbersIn('session')).toEqual(
      ['session', '4', '3', '1', '0.41', '$50,001.93', '+$3.00']);
  });

  test('should tell a screen reader the number in a cell and which way a trade moved it', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at="/" feed={feed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now));
    standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1000)]);
    await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toBe('2 up'));
  });

  test('should mark every number a burst of trades moved, not only the number its last trade moved', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at="/" feed={feed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now));
    standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1000, '0.01', 'bought'), feedFrames.trade(50003, now + 2000)]);
    await waitFor(() => expect(aggregations.spokenIn('this minute', 'sells')).toBe('2 up'));

    expect(aggregations.spokenIn('this minute', 'buys')).toBe('1 up');
  });

  test('should offer a resize handle on every column', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at="/" feed={feed}><LiveMarket><WidenedColumnsTable/></LiveMarket></TestApp>);
    await standInFeed.waitsForASubscriber(feed);

    expect(widenedColumnsTable.columnsWithoutAResizeHandle()).toEqual([]);
  });
});

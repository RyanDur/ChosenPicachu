import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {appAddress} from '@__test_support/appAddress';
import {demosAt} from '@pages/Demos/__test_support';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {aggregations} from '../../../__test_support';

const resizeAddress = demosAt('tables/resize', '?demos-world=react');

const narrowVwap = 'demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';

describe('the widths of the columns, as the address holds them on the part Widen a column', () => {
  test('should open a copied link with the shares it holds', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={`${resizeAddress}&${narrowVwap}`}/>);
    await aggregations.arrived();

    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
  });

  test('should keep the style sheet’s widths when the link holds shares the address refuses', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={`${resizeAddress}&demos-shares=lookback:30.4,vwap:69.6`}/>);
    await aggregations.arrived();

    expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');
  });

  test('should make no share for a column widened by key before the headers have reported their sizes', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={resizeAddress}/>);
    await aggregations.arrived();

    await aggregations.widenByKey('vwap');

    expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap');
  });

  test('should keep a resize in the address, so a copied link opens with the same widths', async () => {
    standInTradeHistory.keepsQuiet();
    const linked = `${resizeAddress}&${narrowVwap}`;
    render(<TestApp at={linked}/>);
    await aggregations.arrived();
    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));

    await aggregations.widenByKey('vwap');

    expect(await appAddress.movedOnFrom(linked)).toBe(
      `${resizeAddress}&demos-shares=lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:10,change:16.3`);
  });

  test('should put the widths back as they were when the reader goes back past a resize', async () => {
    standInTradeHistory.keepsQuiet();
    const linked = `${resizeAddress}&${narrowVwap}`;
    render(<TestApp at={linked} cameFrom={demosAt('tables', '?demos-world=react')}/>);
    await aggregations.arrived();
    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
    await aggregations.widenByKey('vwap');
    await appAddress.movedOnFrom(linked);

    await appAddress.back();

    await waitFor(() => expect(aggregations.resizeHandle('vwap')).toHaveAccessibleName('resize vwap, 8%'));
  });
});

describe('a column resized by the arrows on its handle', () => {
  const linked = `${resizeAddress}&demos-shares=lookback:20,trades:13,buys:12,sells:12,volume:14,vwap:12,change:17`;

  test('should take two points from the column beside it at the right arrow', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();

    await aggregations.resizeByKey('trades', '{ArrowRight}');

    expect(aggregations.resizeHandle('trades')).toHaveAccessibleName('resize trades, 15%');
    expect(aggregations.resizeHandle('buys')).toHaveAccessibleName('resize buys, 10%');
  });

  test('should give two points to the column beside it at the left arrow', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();

    await aggregations.resizeByKey('trades', '{ArrowLeft}');

    expect(aggregations.resizeHandle('trades')).toHaveAccessibleName('resize trades, 11%');
    expect(aggregations.resizeHandle('buys')).toHaveAccessibleName('resize buys, 14%');
  });

  test('should stay in its place', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();

    await aggregations.resizeByKey('trades', '{ArrowRight}');

    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should trade two points with the column that has moved past it', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();
    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    await aggregations.resizeByKey('buys', '{ArrowRight}');

    expect(aggregations.resizeHandle('buys')).toHaveAccessibleName('resize buys, 14%');
    expect(aggregations.resizeHandle('trades')).toHaveAccessibleName('resize trades, 11%');
  });

  test('should say nothing while the arrow is held', async () => {
    const now = 1700000000000;
    const feed = await standInFeed.listens();
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked} feed={feed}/>);
    await aggregations.sharesArrived();
    await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now));

    await aggregations.holdArrowOnHandle('vwap', {repeats: 3});
    standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1000)]);
    await waitFor(() => expect(aggregations.tradesIn('this minute')).toBe('2'));

    expect(aggregations.moveReport()).toBeEmptyDOMElement();
  });

  test('should say the share it came to when the arrow is let go', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();
    const arrow = await aggregations.holdArrowOnHandle('vwap', {repeats: 3});

    await arrow.letGo();

    expect(aggregations.moveReport()).toHaveTextContent('vwap resized to 18%');
  });

  test('should say its share when the reader tabs away with the arrow still held', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={linked}/>);
    await aggregations.sharesArrived();
    const arrow = await aggregations.holdArrowOnHandle('vwap', {repeats: 1});

    await arrow.tabAway();

    expect(aggregations.moveReport()).toHaveTextContent('vwap resized to 14%');
  });
});

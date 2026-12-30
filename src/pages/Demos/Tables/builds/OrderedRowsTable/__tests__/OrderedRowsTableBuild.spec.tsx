import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {freshBrowser} from '@__test_support/freshBrowser';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {standInFeed, feedFrames, tradeHistoryRows} from '@components/market/__test_support';
import {aggregations} from '../../../__test_support';

const menuAddress = demosAt('tables/menu', '?demos-world=react');
const tablesAddress = demosAt('tables', '?demos-world=react');
const byVolume = `${menuAddress}&demos-ordered=volume,descending`;
const byTrades = `${menuAddress}&demos-ordered=trades,descending`;

const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const mostVolumeFirst = ['this hour', 'session', 'last 15 minutes', 'last 5 minutes', 'this minute'];

const filled = async (): Promise<void> => {
  await aggregations.arrived();
  await waitFor(() => expect(aggregations.tradesIn('this hour')).toBe('4'));
};

describe('the table part 8 builds', () => {
  beforeEach(() => standInTradeHistory.answers(tradeHistoryRows));

  test('should give every measure a sort menu, and the lookback none', async () => {
    render(<TestApp at={menuAddress}/>);

    await filled();

    expect(aggregations.columnsWithASortMenu()).toEqual(['trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should give no column a resize handle', async () => {
    render(<TestApp at={menuAddress}/>);

    await filled();

    expect(aggregations.columnsWithAResizeHandle()).toEqual([]);
  });

  test('should say which measure the reader ordered the rows by', async () => {
    render(<TestApp at={menuAddress}/>);
    await filled();

    await aggregations.sort('volume', 'descending');

    expect(aggregations.moveReport()).toHaveTextContent('volume sorted descending');
  });

  test('should say that the reader reset the ordering', async () => {
    render(<TestApp at={byVolume}/>);
    await filled();

    await aggregations.resetTheSort('volume');

    expect(aggregations.moveReport()).toHaveTextContent('volume sort reset');
  });

  test('should close a sort menu left open on Back', async () => {
    const page = freshBrowser().tab();
    render(<TestApp at={byVolume} page={page}/>);
    await filled();
    await aggregations.opensTheSortMenu('volume');
    expect(aggregations.sortMenuIsOpen('volume')).toBe(true);

    page.goesThroughHistoryTo(menuAddress);

    await waitFor(() => expect(aggregations.sortMenuIsOpen('volume')).toBe(false));
  });

  test('should move a row one place up on the up arrow', async () => {
    render(<TestApp at={menuAddress}/>);
    await filled();

    await aggregations.moveRowByKey(5, '{ArrowUp}');

    expect(aggregations.lookbacks()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour']);
  });

  test('should move a column one place to the right on the right arrow', async () => {
    render(<TestApp at={menuAddress}/>);
    await filled();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.columns()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });
});

describe('the ordering of the rows, as the address holds it on the part Order the rows by a measure', () => {
  beforeEach(() => standInTradeHistory.answers(tradeHistoryRows));

  test('should open a copied link ordered by the measure it names', async () => {
    render(<TestApp at={byVolume}/>);

    await filled();

    expect(aggregations.header('volume')).toHaveAttribute('aria-sort', 'descending');
    expect(aggregations.lookbacks()).toEqual(mostVolumeFirst);
  });

  test('should keep a chosen ordering in the address', async () => {
    render(<TestApp at={menuAddress}/>);
    await filled();

    await aggregations.sort('volume', 'descending');

    expect(await appAddress.movedOnFrom(menuAddress)).toBe(byVolume);
  });

  test('should give back the trader’s rows when the reader goes back past an ordering', async () => {
    render(<TestApp at={menuAddress} cameFrom={tablesAddress}/>);
    await filled();
    await aggregations.sort('volume', 'descending');
    await appAddress.movedOnFrom(menuAddress);
    expect(aggregations.lookbacks()).toEqual(mostVolumeFirst);

    await appAddress.back();

    await waitFor(() => expect(aggregations.header('volume')).not.toHaveAttribute('aria-sort'));
    expect(aggregations.lookbacks()).toEqual(tradersRows);
  });

  test('should write nothing when the reader resets a table no measure orders', async () => {
    render(<TestApp at={menuAddress} cameFrom={tablesAddress}/>);
    await filled();
    await aggregations.resetTheSort('volume');
    await aggregations.sort('trades', 'descending');
    await waitFor(() => expect(appAddress.shown()).toBe(byTrades));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(menuAddress));

    await appAddress.back();

    expect(await appAddress.movedOnFrom(menuAddress)).toBe(tablesAddress);
  });

  test('should write nothing when the reader chooses the direction showing again', async () => {
    render(<TestApp at={menuAddress} cameFrom={tablesAddress}/>);
    await filled();
    await aggregations.sort('volume', 'descending');
    await waitFor(() => expect(appAddress.shown()).toBe(byVolume));
    await aggregations.sort('volume', 'descending');
    await aggregations.sort('trades', 'descending');
    await waitFor(() => expect(appAddress.shown()).toBe(byTrades));
    await appAddress.back();
    await waitFor(() => expect(appAddress.shown()).toBe(byVolume));

    await appAddress.back();

    expect(await appAddress.movedOnFrom(byVolume)).toBe(menuAddress);
  });

  test('should trade the ordering for the rows as they now stand when a row moves by its grip', async () => {
    render(<TestApp at={byVolume}/>);
    await filled();

    await aggregations.moveRowByKey(1, '{ArrowDown}');

    expect(await appAddress.movedOnFrom(byVolume))
      .toBe(`${menuAddress}&demos-rows=session,hour,fifteen-minutes,five-minutes,minute`);
  });

  test('should open a copied link in the order the reader left the rows, ordered by no measure', async () => {
    render(<TestApp at={`${menuAddress}&demos-rows=session,hour,fifteen-minutes,five-minutes,minute`}/>);

    await filled();

    expect(aggregations.lookbacks()).toEqual(['session', 'this hour', 'last 15 minutes', 'last 5 minutes', 'this minute']);
    expect(aggregations.header('volume')).not.toHaveAttribute('aria-sort');
  });

  test('should keep its ordering, and write nothing, when a row is lifted and let go where it was', async () => {
    const feed = await standInFeed.listens();
    render(<TestApp at={byVolume} cameFrom={tablesAddress} feed={feed}/>);
    await standInFeed.waitsForASubscriber(feed);
    await filled();
    const mouseButton = aggregations.mouseButtonOnGrip(1);

    await mouseButton.press();
    await mouseButton.letGo();

    standInFeed.broadcast(feed, [feedFrames.trade(50003, 1700000000000, '0.0001')]);
    await waitFor(() => expect(aggregations.tradesIn('this hour')).toBe('5'));
    expect(aggregations.header('volume')).toHaveAttribute('aria-sort', 'descending');
    expect(aggregations.lookbacks()).toEqual(mostVolumeFirst);
    await aggregations.sort('trades', 'descending');
    const afterTheSort = await appAddress.movedOnFrom(byVolume);
    await appAddress.back();
    expect(await appAddress.movedOnFrom(afterTheSort)).toBe(byVolume);
  });

  test('should take the ordering out of the address on reset', async () => {
    render(<TestApp at={byVolume}/>);
    await filled();

    await aggregations.resetTheSort('volume');

    expect(await appAddress.movedOnFrom(byVolume)).toBe(menuAddress);
  });

  test('should order the rows by the address when the reader comes from a part whose table no measure orders', async () => {
    render(<TestApp at={demosAt('tables/row', '?demos-world=react&demos-ordered=volume,descending')}/>);
    await filled();
    expect(aggregations.lookbacks()).toEqual(tradersRows);

    await partFoot.follow('Next: 8. Order the rows by a measure');

    await waitFor(() => expect(aggregations.header('volume')).toHaveAttribute('aria-sort', 'descending'));
    expect(aggregations.lookbacks()).toEqual(mostVolumeFirst);
  });
});

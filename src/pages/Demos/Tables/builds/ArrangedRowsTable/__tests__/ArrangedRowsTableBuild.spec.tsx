import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {blurFocusOnMoves} from '@__test_support/blurFocusOnMoves';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {demosAt} from '@pages/Demos/__test_support';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {aggregations} from '../../../__test_support';

const rowAddress = demosAt('tables/row', '?demos-world=react');
const tablesAddress = demosAt('tables', '?demos-world=react');

const tradersRows = ['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session'];
const sessionAboveHour = ['this minute', 'last 5 minutes', 'last 15 minutes', 'session', 'this hour'];

describe('the table part 7 builds', () => {
  beforeEach(() => standInTradeHistory.keepsQuiet());

  test('should move a row one place up on the up arrow, and keep the focus on its grip', async () => {
    blurFocusOnMoves();
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();

    await aggregations.moveRowByKey(5, '{ArrowUp}');

    expect(aggregations.lookbacks()).toEqual(sessionAboveHour);
    expect(aggregations.gripIn('session')).toHaveFocus();
  });

  test('should move the first row one place down on the down arrow', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();

    await aggregations.moveRowByKey(1, '{ArrowDown}');

    expect(aggregations.lookbacks())
      .toEqual(['last 5 minutes', 'this minute', 'last 15 minutes', 'this hour', 'session']);
  });

  test('should keep a moved row where the reader put it when a trade arrives', async () => {
    const now = 1700000000000;
    const feed = await standInFeed.listens();
    render(<TestApp at={rowAddress} feed={feed}/>);
    await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now));
    await aggregations.moveRowByKey(5, '{ArrowUp}');

    standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1000)]);

    await waitFor(() => expect(aggregations.tradesIn('session')).toBe('2'));
    expect(aggregations.lookbacks()).toEqual(sessionAboveHour);
  });

  test('should name a moved row’s grip for the place the row now stands in', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();

    await aggregations.moveRowByKey(5, '{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(aggregations.gripIn('session')).toHaveAccessibleName('move row 1');
  });

  test('should move a column one place to the right on the right arrow', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    expect(aggregations.columns()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should leave the rows as they are for an arrow key pressed on a row being held', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOnGrip(3);
    await mouseButton.press();

    await aggregations.moveRowByKey(3, '{ArrowDown}');

    expect(aggregations.lookbacks()).toEqual(tradersRows);
    await mouseButton.letGo();
  });

  test('should leave the rows as they are for an arrow key pressed on a row while a column is held', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOn('trades');
    await mouseButton.press();

    await aggregations.moveRowByKey(3, '{ArrowDown}');

    expect(aggregations.lookbacks()).toEqual(tradersRows);
    await mouseButton.letGo();
  });

  test('should give each row a grip and no column a menu or a handle', async () => {
    render(<TestApp at={rowAddress}/>);

    await aggregations.arrived();

    expect(aggregations.buttons()).toEqual(['move row 1', 'move row 2', 'move row 3', 'move row 4', 'move row 5']);
  });
});

describe('the order of the rows, as the address holds it on the part Move a row', () => {
  beforeEach(() => standInTradeHistory.keepsQuiet());

  test('should keep a move in the address', async () => {
    render(<TestApp at={rowAddress}/>);
    await aggregations.arrived();

    await aggregations.moveRowByKey(5, '{ArrowUp}');

    expect(await appAddress.movedOnFrom(rowAddress))
      .toBe(`${rowAddress}&demos-rows=minute,five-minutes,fifteen-minutes,session,hour`);
  });

  test('should open a copied link with its rows in the reader’s order', async () => {
    render(<TestApp at={`${rowAddress}&demos-rows=session,minute,five-minutes,fifteen-minutes,hour`}/>);
    await aggregations.arrived();

    await waitFor(() => expect(aggregations.lookbacks())
      .toEqual(['session', 'this minute', 'last 5 minutes', 'last 15 minutes', 'this hour']));
  });

  test('should put the rows back as they were when the reader goes back past a move', async () => {
    render(<TestApp at={rowAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    await aggregations.moveRowByKey(5, '{ArrowUp}');
    await appAddress.movedOnFrom(rowAddress);
    expect(aggregations.lookbacks()).toEqual(sessionAboveHour);

    await appAddress.back();

    await waitFor(() => expect(aggregations.lookbacks()).toEqual(tradersRows));
  });

  test('should put the rows where an earlier move left them when the reader goes back to it', async () => {
    render(<TestApp at={rowAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    await aggregations.moveRowByKey(5, '{ArrowUp}');
    const addressAfterFirstMove = await appAddress.movedOnFrom(rowAddress);
    await aggregations.moveRowByKey(1, '{ArrowDown}');
    await appAddress.movedOnFrom(addressAfterFirstMove);

    await appAddress.back();

    await waitFor(() => expect(aggregations.lookbacks()).toEqual(sessionAboveHour));
  });

  test('should write nothing when a row is lifted and let go where it was', async () => {
    render(<TestApp at={rowAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    await aggregations.moveRowByKey(3, '{ArrowUp}');
    const addressAfterMove = await appAddress.movedOnFrom(rowAddress);
    const mouseButton = aggregations.mouseButtonOnGrip(3);
    await mouseButton.press();
    await mouseButton.letGo();

    await appAddress.back();

    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(rowAddress);
  });

  test('should write nothing for an arrow key pressed on a row being held', async () => {
    render(<TestApp at={rowAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOnGrip(3);
    await mouseButton.press();
    await aggregations.moveRowByKey(3, '{ArrowDown}');
    await mouseButton.letGo();
    await aggregations.moveRowByKey(3, '{ArrowUp}');
    const addressAfterMove = await appAddress.movedOnFrom(rowAddress);

    await appAddress.back();

    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(rowAddress);
  });

  test('should keep the ordering of part 8 when a row is lifted and let go where it was', async () => {
    const orderedByVolume = `${rowAddress}&demos-ordered=volume,descending`;
    render(<TestApp at={orderedByVolume} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOnGrip(3);
    await mouseButton.press();
    await mouseButton.letGo();
    await aggregations.moveRowByKey(3, '{ArrowUp}');
    const addressAfterMove = await appAddress.movedOnFrom(orderedByVolume);

    await appAddress.back();

    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(orderedByVolume);
  });
});

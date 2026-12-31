import {waitFor} from '@testing-library/react';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {vanillaFrame} from '../../frame/__test_support';
import arrangedColumnsHtml from '../ArrangedColumnsTable/vanilla/arranged-columns-table.html?raw';
import {arrangedColumnsBoot} from '../ArrangedColumnsTable/vanilla/boot';
import {columnsMovedMessage} from '../../columnOrder';
import {tableFacts} from '../../tableFacts';

describe('the arranged columns frame', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  test('should give no row a grip and no column a menu or a handle', () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect(vanillaFrame.controls()).toEqual([]);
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
    const feed = await standInFeed.listens();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await standInFeed.waitsForSubscriber(feed);

    standInFeed.broadcast(feed, [feedFrames.trade(100), feedFrames.trade(101, 1700000000000 - 120000)]);

    await waitFor(() => expect(vanillaFrame.cell('session', 'trades')).toHaveTextContent('2'));
    expect(vanillaFrame.cell('this minute', 'trades')).toHaveTextContent('1');
  });
});

describe('a column the reader holds in the arranged columns frame', () => {
  const firstOrder = ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'];

  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  test('should stay in its place when an arrow key is pressed', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await standInFeed.waitsForSubscriber(feed);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    await mouseButton.letGo();

    standInFeed.broadcast(feed, [feedFrames.trade(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.columnOrder()).toEqual(firstOrder);
  });

  test('should keep an arrow key from moving any other column', async () => {
    const feed = await standInFeed.listens();
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into, {feed});
    await standInFeed.waitsForSubscriber(feed);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');
    await mouseButton.letGo();

    standInFeed.broadcast(feed, [feedFrames.trade(100)]);
    await waitFor(() => expect(vanillaFrame.numberIn('session', 'trades')).toBe('1'));
    expect(vanillaFrame.columnOrder()).toEqual(firstOrder);
  });
});

describe('what the arranged columns frame tells its page', () => {
  const landings: string[] = [];
  const arrangements: (readonly string[])[] = [];
  const reports: string[] = [];
  const hearing = ({data}: MessageEvent): void => {
    columnsMovedMessage.heard(data).map(columns => landings.push(columns));
    tableFacts.heard(data).map(facts => {
      arrangements.push(facts.arrangement);
      reports.push(tableFacts.said(facts).reportOr('nothing yet'));
    });
  };

  beforeEach(() => {
    landings.length = 0;
    arrangements.length = 0;
    reports.length = 0;
    window.addEventListener('message', hearing);
  });

  afterEach(() => {
    window.removeEventListener('message', hearing);
    document.body.innerHTML = '';
  });

  test('should be the columns in their first order as it stands', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await waitFor(() => expect(arrangements).toEqual([['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']]));
  });

  test('should be where a column landed when an arrow key moved it', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');

    await waitFor(() => expect(reports).toContain('buys moved to column 4 of 7'));
  });

  test('should be no landing for a column let go where it was pressed', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();
    await mouseButton.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    await waitFor(() => expect(landings).toEqual(['buys,trades,sells,volume,vwap']));
  });

  test('should be no landing for an arrow key pressed on a column being held', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();
    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');
    await mouseButton.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    await waitFor(() => expect(landings).toEqual(['buys,trades,sells,volume,vwap']));
  });

  test('should be no landing for an arrow key pressed on another column while one is held', async () => {
    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);
    const mouseButton = vanillaFrame.mouseButtonOn('trades');
    await mouseButton.press();
    await vanillaFrame.moveColumnByKey('buys', '{ArrowRight}');
    await mouseButton.letGo();

    await vanillaFrame.moveColumnByKey('trades', '{ArrowRight}');

    expect(vanillaFrame.columnOrder()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']);
    await waitFor(() => expect(landings).toEqual(['buys,trades,sells,volume,vwap']));
  });
});

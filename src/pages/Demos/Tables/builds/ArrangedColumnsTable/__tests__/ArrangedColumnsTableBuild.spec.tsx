import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {appAddress} from '@__test_support/appAddress';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {standInFeed, feedFrames} from '@components/market/__test_support';
import {aggregations} from '../../../__test_support';
import {partStory} from '@pages/Demos/Tables/stories/__test_support';

const columnAddress = demosAt('tables/column', '?demos-world=react');
const tablesAddress = demosAt('tables', '?demos-world=react');

describe('the story part 6 builds', () => {
  const storyWords = 'The trader can move a column';

  test('should open the part on the story, before anything else under the part’s head', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.firstUnderHead('Move a column')).toBe(storyWords);
  });

  test('should name the card by the story, with the trader’s words', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.card(storyWords)).toEqual([
      'The story this part builds',
      storyWords,
      'so that the measures they compare sit beside each other.',
      'The trader said: “never next to each other”'
    ]);
  });

  test('should say how we will know it is done before it gives the examples', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.completionLines()).toEqual([
      'How we will know it is done',
      'Before we build, we ask the trader how we will know this story is done, and write down a few examples we can '
        + 'check.',
      'the examples'
    ]);
  });

  test('should link its examples to the z-index part that teaches a story’s confirmation', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    await partStory.followFromExamples('examples');

    expect(await appAddress.movedOnFrom(columnAddress))
      .toBe(demosAt('z-index/lets-build-this-feature', '?demos-world=react'));
  });

  test('should write five examples, each a given, a when and a then, in the board’s words', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.examples()).toEqual([
      [
        'Given the trader presses the header of a column',
        'When they drag it past the column beside it',
        'Then the two change places, in the header and in every row.'
      ],
      [
        'Given trades keep arriving',
        'When the trader is moving a column',
        'Then the numbers keep changing and the column stays where the trader has put it.'
      ],
      [
        'Given the trader uses a keyboard',
        'When they focus a column’s header and press the left or right arrow',
        'Then the column moves one place that way.'
      ],
      [
        'Given a column has moved',
        'When the move ends',
        'Then a screen reader says where it landed, such as “buys moved to column 2 of 7”.'
      ],
      [
        'Given the first column or the last',
        'When the trader tries to move it',
        'Then it stays, so the table keeps its edges.'
      ]
    ]);
  });

  test('should say what we put in front of the trader, and what their answer decides', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.proposalLines()).toEqual([
      'What we put in front of the trader',
      'The live table, with columns they can move. We go through the examples with them. We also ask '
        + 'something the sketch left open: whether their arrangement should still be there the next time they open '
        + 'the page. What they say confirms this story or changes it before we build the next.'
    ]);
  });

  test('should end the part on what we put in front of the trader', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    expect(await partStory.lastBeforeFoot('Move a column')).toBe('What we put in front of the trader');
  });

  test('should put the story and its examples before the table, and what we put in front of the trader after it',
    async () => {
      standInTradeHistory.keepsQuiet();
      render(<TestApp at={columnAddress}/>);

      expect(await partStory.inOrderAround('A column that moves while the numbers keep arriving', storyWords)).toEqual([
        storyWords,
        'How we will know it is done',
        'A column that moves while the numbers keep arriving',
        'What we put in front of the trader'
      ]);
    });
});

describe('the table part 6 builds', () => {
  test('should show its rows in lookback order with no column sorted, after the reader sorts the finished table',
    async () => {
      const now = 1700000000000;
      const feed = await standInFeed.listens();
      standInTradeHistory.keepsQuiet();
      render(<TestApp at={demosAt('tables/resize', '?demos-world=react')} feed={feed}/>);
      await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now - 120000));
      standInFeed.broadcast(feed, [feedFrames.trade(50002, now)]);
      await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toMatch(/^1/));
      await aggregations.sort('trades', 'descending');
      expect(aggregations.header('trades')).toHaveAttribute('aria-sort', 'descending');

      await demosPage.followFirst('Move a column');
      await aggregations.arrived();

      expect(aggregations.lookbacks()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
      expect(aggregations.header('trades')).not.toHaveAttribute('aria-sort');
    });

  test('should give no row a grip and no column a menu or a handle', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);

    await aggregations.arrived();

    expect(aggregations.buttons()).toEqual([]);
  });

  test('should move a column one place to the right on the right arrow, and keep the focus on its header', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('buys', '{ArrowRight}');

    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'sells', 'buys', 'volume', 'vwap', 'change']);
    expect(aggregations.header('buys')).toHaveFocus();
  });

  test('should say where a moved column landed', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('buys', '{ArrowRight}');

    expect(aggregations.moveReport()).toHaveTextContent('buys moved to column 4 of 7');
  });

  test('should keep the first column first when the column beside it is moved toward it', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('trades', '{ArrowLeft}');

    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should keep the last column last when the column beside it is moved toward it', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('vwap', '{ArrowRight}');

    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']);
  });

  test('should open a copied link with the order of the columns it holds', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={`${columnAddress}&demos-columns=vwap,trades,buys,sells,volume`}/>);
    await aggregations.arrived();

    await waitFor(() =>
      expect(aggregations.columns()).toEqual(['lookback', 'vwap', 'trades', 'buys', 'sells', 'volume', 'change']));
  });

  test('should refuse a doubled order and move from the default', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={`${columnAddress}&demos-columns=vwap,vwap,buys,sells,volume`}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');

    await waitFor(() =>
      expect(aggregations.columns()).toEqual(['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change']));
  });

  test('should keep a move in the address, so a copied link opens with the same order', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('buys', '{ArrowRight}');

    expect(await appAddress.movedOnFrom(columnAddress))
      .toBe(`${columnAddress}&demos-columns=trades,sells,buys,volume,vwap`);
  });

  test('should keep the moved order once the address holds it', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress}/>);
    await aggregations.arrived();

    await aggregations.moveColumnByKey('buys', '{ArrowRight}');
    await appAddress.movedOnFrom(columnAddress);

    expect(aggregations.columns()).toEqual(['lookback', 'trades', 'sells', 'buys', 'volume', 'vwap', 'change']);
  });

  test('should put the columns back as they were when the reader goes back past a move', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    await aggregations.moveColumnByKey('buys', '{ArrowRight}');
    await appAddress.movedOnFrom(columnAddress);

    await appAddress.back();

    await waitFor(() =>
      expect(aggregations.columns()).toEqual(['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change']));
  });

  test('should say which way a trade moved a number', async () => {
    const now = 1700000000000;
    const feed = await standInFeed.listens();
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress} feed={feed}/>);
    await aggregations.afterItsFirstTrade(feed, feedFrames.trade(50001, now));

    standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1000)]);

    await waitFor(() => expect(aggregations.spokenIn('this minute', 'trades')).toBe('2 up'));
  });
});

describe('a column the reader holds in part 6', () => {
  const tradesOnePlaceOver = ['lookback', 'buys', 'trades', 'sells', 'volume', 'vwap', 'change'];

  test('should stay in its place when an arrow key is pressed', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOn('trades');
    await mouseButton.press();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');
    await mouseButton.letGo();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');
    const addressAfterMove = await appAddress.movedOnFrom(columnAddress);
    expect(aggregations.columns()).toEqual(tradesOnePlaceOver);
    await appAddress.back();
    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(columnAddress);
  });

  test('should keep an arrow key from moving any other column', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    const mouseButton = aggregations.mouseButtonOn('trades');
    await mouseButton.press();

    await aggregations.moveColumnByKey('buys', '{ArrowRight}');
    await mouseButton.letGo();

    await aggregations.moveColumnByKey('trades', '{ArrowRight}');
    const addressAfterMove = await appAddress.movedOnFrom(columnAddress);
    expect(aggregations.columns()).toEqual(tradesOnePlaceOver);
    await appAddress.back();
    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(columnAddress);
  });

  test('should write nothing when it is let go where it was pressed', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={columnAddress} cameFrom={tablesAddress}/>);
    await aggregations.arrived();
    await aggregations.moveColumnByKey('trades', '{ArrowRight}');
    const addressAfterMove = await appAddress.movedOnFrom(columnAddress);
    const mouseButton = aggregations.mouseButtonOn('trades');
    await mouseButton.press();
    await mouseButton.letGo();

    await appAddress.back();

    expect(await appAddress.movedOnFrom(addressAfterMove)).toBe(columnAddress);
  });
});

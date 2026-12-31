import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt, dials} from '@pages/Demos/__test_support';
import {standInFeed, tradeHistoryRows, feedFrames} from '@components/market/__test_support';
import {stillTable} from '../../builds/StillTable/__test_support/stillTable';
import {liveFrame} from '../../builds/LiveTable/LiveTableBuild/__test_support/liveFrame';
import {tradePath} from '../../builds/LiveTable/LiveTableBuild/TradePath/__test_support/tradePath';
import {tickedCell} from '../../__test_support/tickedCell';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {partStory} from '@pages/Demos/Tables/stories/__test_support';

const livePartPage = demosAt('tables/the-live-table-and-the-store', '?demos-world=react');
const vanillaPartPage = demosAt('tables/the-live-table-and-the-store', '?demos-world=vanilla');
const refusal = 'The market didn’t answer. Reload to try again.';
const now = 1700000000000;

const livePartStreaming = async () => {
  standInTradeHistory.answers([]);
  const feed = await standInFeed.listens();
  render(<TestApp at={livePartPage} feed={feed}/>);
  await standInFeed.waitsForSubscriber(feed);
  return feed;
};

describe('the live table on its part', () => {
  test('should take the React reader from reducers.fromSome to the charts part that defines it', async () => {
    render(<TestApp at={livePartPage}/>);

    await tablesTab.follow('reducers.fromSome');

    expect(await appAddress.movedOnFrom(livePartPage)).toBe(`${chartPageAt('open-a-socket')}?demos-world=react`);
  });

  test('should show the path of a trade in the vanilla world before its frame stands', async () => {
    render(<TestApp at={vanillaPartPage}/>);

    expect(await tradePath.found()).toBeInTheDocument();
  });

  test('should show the table in a window whose bar says what its colors mean', async () => {
    standInTradeHistory.answers([]);
    render(<TestApp at={livePartPage}/>);

    expect(await stillTable.findFigure(
      'The table · a number the newest trade raised is green, and one it lowered is orange'))
      .toContainElement(await stillTable.found());
  });

  test('should show the path of a trade before the table’s window', async () => {
    standInTradeHistory.answers([]);
    render(<TestApp at={livePartPage}/>);

    const path = await tradePath.found();
    const tableFigure = await stillTable.findFigure(/^The table · /);

    expect(path.compareDocumentPosition(tableFigure)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('should show the vanilla table in a window whose bar says what its colors mean', async () => {
    render(<TestApp at={vanillaPartPage}/>);

    expect(await stillTable.findFigure(
      'The table · a number the newest trade raised is green, and one it lowered is orange'))
      .toContainElement(await liveFrame.found());
  });

  test('should show the vanilla path of a trade before the table’s window, waiting for the first trade', async () => {
    render(<TestApp at={vanillaPartPage}/>);

    const path = await tradePath.found();

    const tableFigure = await stillTable.findFigure(/^The table · /);

    expect(path.compareDocumentPosition(tableFigure)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(path).toHaveTextContent('waiting for the first trade');
  });

  test('should keep the vanilla path and the line on what the frame tells, though the page’s market holds a trade',
    async () => {
      const feed = await livePartStreaming();
      await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn)).toContain('0'));
      standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought')]);
      await demosPage.findSays(/^1 trade held/);

      await dials.choose('world', 'Vanilla');

      expect(await tradePath.step('2 · an action')).toHaveTextContent('waiting for the first trade');
      expect(await demosPage.findSays('No trades held in the last hour.')).toBeVisible();
    });

  test('should fill its numbers from the market’s recent trades', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at={livePartPage}/>);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('should tell a refused recent past once, in the banner, and not under the table', async () => {
    standInTradeHistory.refuses();
    render(<TestApp at={livePartPage}/>);

    expect(await demosPage.findAlert()).toHaveTextContent(/the trade history/);
    expect(demosPage.saysIfAny(refusal)).not.toBeInTheDocument();
  });

  test('should name the five steps of a trade’s path, in order', async () => {
    render(<TestApp at={livePartPage}/>);

    expect(await tradePath.stepNames())
      .toEqual(['1 · the socket', '2 · an action', '3 · the store', '4 · a read', '5 · the table']);
  });

  test('before the first trade, the path’s action should wait for one', async () => {
    await livePartStreaming();

    expect(await tradePath.step('2 · an action')).toHaveTextContent('waiting for the first trade');
  });

  test('the path’s action should name a lone trade’s side and size', async () => {
    const feed = await livePartStreaming();

    const action = await tradePath.step('2 · an action');

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought')]);

    await waitFor(() => expect(action).toHaveTextContent('tradesArrived: a buy of 0.2 BTC'));
  });

  test('the path’s action should name how many trades came together, and the newest', async () => {
    const feed = await livePartStreaming();

    const action = await tradePath.step('2 · an action');

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 2, '0.1', 'sold'), feedFrames.trade(50002, now - 1, '0.3', 'sold'),
      feedFrames.trade(50003, now, '0.2', 'bought')]);

    await waitFor(() => expect(action).toHaveTextContent('tradesArrived: 3 trades, the newest a buy of 0.2 BTC'));
  });

  test('the path’s action should name the newest trade by its time, when a batch comes out of order', async () => {
    const feed = await livePartStreaming();

    const action = await tradePath.step('2 · an action');

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought'), feedFrames.trade(50002, now - 1, '0.3', 'sold')]);

    await waitFor(() => expect(action).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC'));
  });

  test('the path’s store should count the trades it holds for the last hour', async () => {
    const feed = await livePartStreaming();

    const store = await tradePath.step('3 · the store');

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1, '0.1', 'sold'), feedFrames.trade(50002, now, '0.2', 'bought')]);

    await waitFor(() => expect(store).toHaveTextContent('2 trades in the last hour'));
  });

  test('the path’s store should count a lone trade as one', async () => {
    const feed = await livePartStreaming();

    const store = await tradePath.step('3 · the store');

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought')]);

    await waitFor(() => expect(store).toHaveTextContent('1 trade in the last hour'));
  });

  test('the path’s table should count only the cells that leave their dash once an empty recent past arrives',
    async () => {
      await livePartStreaming();

      const tableStep = await tradePath.step('5 · the table');

      await waitFor(() => expect(tableStep).toHaveTextContent('20 of 30 cells written'));
    });

  test('should say how many trades the store holds and how many cells the last write changed', async () => {
    const feed = await livePartStreaming();
    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn)).toContain('0'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1, '0.1', 'sold'), feedFrames.trade(50002, now, '0.2', 'bought')]);

    expect(await demosPage.findSays('2 trades held. The last write changed 30 of 30 cells.')).toBeVisible();
  });

  test('should count a lone trade held as one', async () => {
    const feed = await livePartStreaming();
    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn)).toContain('0'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought')]);

    expect(await demosPage.findSays('1 trade held. The last write changed 25 of 30 cells.')).toBeVisible();
  });

  test('while the recent past is still on its way, should say how many trades the store holds, and nothing of a write',
    async () => {
      standInTradeHistory.keepsQuiet();
      const feed = await standInFeed.listens();
      render(<TestApp at={livePartPage} feed={feed}/>);
      await standInFeed.waitsForSubscriber(feed);

      standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1, '0.1', 'sold'), feedFrames.trade(50002, now, '0.2', 'bought')]);

      expect(await demosPage.findSays('2 trades held.')).toBeVisible();
    });

  test('before the first trade, should say the store holds none in the last hour, and nothing of a write', async () => {
    await livePartStreaming();

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn)).toContain('0'));

    expect(demosPage.says('No trades held in the last hour.')).toBeVisible();
  });

  test('should keep the number the trader is reading in its row and column when a trade arrives that does not count toward it',
    async () => {
      const feed = await livePartStreaming();
      standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.2', 'bought')]);
      await waitFor(() => expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'buys'))).toBe('1'));
      const [rowsBefore, columnsBefore] = [stillTable.rowNames(), stillTable.columnNames()];

      standInFeed.broadcast(feed, [feedFrames.trade(50002, now + 1, '0.3', 'sold')]);

      await waitFor(() => expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'sells'))).toBe('1'));
      expect([stillTable.rowNames(), stillTable.columnNames()]).toEqual([rowsBefore, columnsBefore]);
      expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'buys'))).toBe('1');
    });

  test('should link to the charts part that opens the socket', async () => {
    render(<TestApp at={livePartPage}/>);

    await tablesTab.follow('Charts part 2');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('open-a-socket', '?demos-world=react'));
  });
});

describe('the story part 5 builds', () => {
  const storyWords = 'The trader can watch the market live, one period beside another';

  test('should open the part on the story, before anything else under the part’s head', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.firstUnderHead('Watch the market live')).toBe(storyWords);
  });

  test('should name the card by the story, with the trader’s words', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.card(storyWords)).toEqual([
      'The story this part builds',
      storyWords,
      'so that the numbers stay current without a single refresh.',
      'The trader said: “the numbers are old”'
    ]);
  });

  test('should say how we will know it is done before it gives the examples', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.completionLines()).toEqual([
      'How we will know it is done',
      'Before we build, we ask the trader how we will know this story is done, and write down a few examples we can '
        + 'check.',
      'the examples'
    ]);
  });

  test('should link its examples to the z-index part that teaches a story’s confirmation', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    await partStory.followFromExamples('examples');

    expect(await appAddress.movedOnFrom(livePartPage))
      .toBe(demosAt('z-index/lets-build-this-feature', '?demos-world=react'));
  });

  test('should write five examples, each a given, a when and a then', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.examples()).toEqual([
      [
        'Given the trader opens the page part-way through a session',
        'When the table shows',
        'Then it holds the recent past, not zeros.'
      ],
      [
        'Given the page is open',
        'When a trade arrives',
        'Then every lookback that trade falls in shows new totals, with no refresh.'
      ],
      [
        'Given a trade is more than a minute older than the newest one',
        'When the table shows',
        'Then “this minute” does not count it.'
      ],
      [
        'Given a trade changed a number',
        'When the trader looks at it',
        'Then they can see whether it went up or down.'
      ],
      [
        'Given the trader is reading a number',
        'When a trade arrives that does not count toward it',
        'Then that number stays in its place.'
      ]
    ]);
  });

  test('should say what we put in front of the trader, and what their answer decides', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.proposalLines()).toEqual([
      'What we put in front of the trader',
      'The same table, now moving. We go through the examples with them. We also ask something the sketch '
        + 'left open: what it is like when a number changes while they are reading it. What they say confirms this '
        + 'story or changes it before we build the next.'
    ]);
  });

  test('should end the part on what we put in front of the trader', async () => {
    standInTradeHistory.keepsQuiet();
    render(<TestApp at={livePartPage}/>);

    expect(await partStory.lastBeforeFoot('Watch the market live')).toBe('What we put in front of the trader');
  });

  test('should put the story and its examples before the table, and what we put in front of the trader after it',
    async () => {
      standInTradeHistory.keepsQuiet();
      render(<TestApp at={livePartPage}/>);

      expect(await partStory.inOrderAround('The table, kept current by a store', storyWords)).toEqual([
        storyWords,
        'How we will know it is done',
        'The table, kept current by a store',
        'What we put in front of the trader'
      ]);
    });
});

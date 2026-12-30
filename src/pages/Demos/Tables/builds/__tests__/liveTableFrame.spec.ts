import {waitFor} from '@testing-library/react';
import {environment} from '@transport';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {standInFeed, tradeHistoryRows, Feed, feedFrames} from '@components/market/__test_support';
import liveHtml from '../LiveTable/vanilla/live-table.html?raw';
import {liveFill} from '../LiveTable/vanilla';
import {stillTable} from '../StillTable/__test_support/stillTable';
import {tickedCell} from '../../__test_support/tickedCell';
import {TradesFacts, tradesHeldMessage} from '../../tradesFacts';

const now = 1700000000000;
const refusal = 'The market didn’t answer. Reload to try again.';

const standStreaming = async (feedSettings = environment, html = liveHtml): Promise<Feed> => {
  const feed = await standInFeed.listens();
  document.body.innerHTML = html;
  liveFill.into(document, {...feedSettings, tradeFeed: feed.url});
  await standInFeed.waitsForASubscriber(feed);
  return feed;
};

const broadcastsCountedTrade = async (feed: Feed): Promise<void> => {
  standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1000, '0.10', 'bought')]);
  await waitFor(() => expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));
};

describe('the live frame', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    standInFeed.hangUpAll();
  });

  test('stands in a region named for it', async () => {
    standInTradeHistory.keepsQuiet();
    await standStreaming();

    expect(stillTable.inTheLiveRegion())
      .toBeInTheDocument();
  });

  test('keeps its dashes, and says it is busy, until the recent past arrives', async () => {
    standInTradeHistory.keepsQuiet();
    await standStreaming();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('fills its numbers from the market’s recent trades, and stops saying it is busy', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    await standStreaming();

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('its numbers change as trades arrive', async () => {
    standInTradeHistory.answers([]);
    const feed = await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this minute').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('tells a screen reader which way the newest trade moved a number', async () => {
    standInTradeHistory.answers([]);
    const feed = await standStreaming();
    await broadcastsCountedTrade(feed);

    standInFeed.broadcast(feed, [feedFrames.trade(50002, now, '0.10', 'bought')]);

    await waitFor(() => expect(tickedCell.heardIn(stillTable.cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('says the market didn’t answer when it refuses the recent past', async () => {
    standInTradeHistory.refuses();
    await standStreaming();

    expect(await stillTable.findLineUnder()).toHaveTextContent(refusal);
  });

  test('says the feed stopped when it hangs up', async () => {
    standInTradeHistory.answers([]);
    const feed = await standStreaming();

    standInFeed.hangUp(feed);

    await waitFor(() => expect(stillTable.lineUnder()).toHaveTextContent('The feed stopped. Reload to try again.'));
  });

  test('after the market refuses the recent past, counts only the trades that stream in', async () => {
    standInTradeHistory.refuses();
    const feed = await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('says the market didn’t answer once, however many trades arrive after', async () => {
    standInTradeHistory.refuses();
    const feed = await standStreaming();
    const status = await stillTable.findLineUnder();
    await waitFor(() => expect(status).toHaveTextContent(refusal));
    const said = status.firstChild;

    await broadcastsCountedTrade(feed);
    standInFeed.broadcast(feed, [feedFrames.trade(50002, now, '0.10', 'bought')]);
    await waitFor(() => expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('2'));

    expect(status.firstChild).toBe(said);
  });

  test('says nothing of the market when it answers', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.lineUnder()).toHaveTextContent('');
  });

  test('with no recent past to ask, counts the trades that stream in without waiting, and says nothing', async () => {
    const feed = await standStreaming({...environment, tradeHistory: ''});

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
    expect(stillTable.lineUnder()).toHaveTextContent('');
  });

  test('holds no grip, no menu and no handle', async () => {
    standInTradeHistory.answers([]);
    await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.controls()).toEqual([]);
  });

  describe('what it tells its page', () => {
    const postedFacts: TradesFacts[] = [];
    const hearing = ({data}: MessageEvent): void => {
      tradesHeldMessage.heard(data).map(held => postedFacts.push(held));
    };
    beforeEach(() => {
      postedFacts.length = 0;
      window.addEventListener('message', hearing);
    });
    afterEach(() => window.removeEventListener('message', hearing));

    test('how many trades it holds, how many cells its last write changed, and what it brought', async () => {
      standInTradeHistory.answers([]);
      const feed = await standStreaming();

      await broadcastsCountedTrade(feed);

      await waitFor(() => expect(postedFacts).toContainEqual(
        {held: 1, cellsChanged: 25, delivered: {tradeCount: 1, newest: {takerSide: 'buy', size: 0.1}}}));
    });

    test('no delivery before the first trade', async () => {
      standInTradeHistory.answers([]);
      await standStreaming();

      await waitFor(() => expect(postedFacts).not.toHaveLength(0));
      expect(postedFacts).not.toContainEqual(expect.objectContaining({delivered: expect.anything()}));
    });

    test('how many trades came together, and the newest of them', async () => {
      standInTradeHistory.answers([]);
      const feed = await standStreaming();

      standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1, '0.1', 'sold'), feedFrames.trade(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(postedFacts).toContainEqual(
        expect.objectContaining({delivered: {tradeCount: 2, newest: {takerSide: 'buy', size: 0.2}}})));
    });

    test('the trades its own store holds for the last hour', async () => {
      standInTradeHistory.answers([]);
      const feed = await standStreaming();

      standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1, '0.1', 'sold'), feedFrames.trade(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(postedFacts).toContainEqual(expect.objectContaining({held: 2})));
    });

    test('only the cells that leave their dash once an empty recent past arrives', async () => {
      standInTradeHistory.answers([]);
      await standStreaming();

      await waitFor(() => expect(postedFacts).toContainEqual(expect.objectContaining({cellsChanged: 20})));
    });
  });
});

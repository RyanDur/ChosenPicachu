import {not} from '@ryandur/sand';
import {screen, waitFor, within} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {broadcast, Feed, hangUp, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {liveFill} from '../LiveTable/Vanilla';
import {stillTable} from '../__test_support/still-table';
import {tradePath} from '../__test_support/trade-path';
import {ticked} from '../../__test_support/ticked';
import {TradesHeld} from '../../tradesHeld';
import {tradesHeldMessage} from '../../tradesHeldMessage';

const now = 1700000000000;
const refusal = 'The market didn’t answer. Reload to try again.';

const standStreaming = async (exchange = environment, html = liveHtml): Promise<Feed> => {
  const feed = await listeningFeed();
  document.body.innerHTML = html;
  liveFill.into(document, {...exchange, tradeFeed: feed.url});
  await feedIsSubscribed(feed);
  return feed;
};

const aTradeIsCounted = async (feed: Feed): Promise<void> => {
  broadcast(feed, [tradeFrame(50001, now - 1000, '0.10', 'bought')]);
  await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));
};

describe('the live frame', () => {
  test('stands in a region named for it', async () => {
    tradeHistoryKeepsQuiet();
    await standStreaming();

    expect(within(screen.getByRole('region', {name: 'the live table'})).getByRole('table', {name: 'Totals by lookback'}))
      .toBeInTheDocument();
  });

  test('keeps its dashes, and says it is busy, until the recent past arrives', async () => {
    tradeHistoryKeepsQuiet();
    await standStreaming();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('fills its numbers from the market’s recent trades, and stops saying it is busy', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    await standStreaming();

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
  });

  test('its numbers change as trades arrive', async () => {
    tradeHistoryAnswers([]);
    const feed = await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this minute').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('tells its page how many trades it holds and how many cells the newest one changed', async () => {
    const told: TradesHeld[] = [];
    const hearing = ({data}: MessageEvent): void => {
      tradesHeldMessage.heard(data).map(held => told.push(held));
    };
    window.addEventListener('message', hearing);
    tradeHistoryAnswers([]);
    const feed = await standStreaming();

    await aTradeIsCounted(feed);

    await waitFor(() => expect(told).toContainEqual({held: 1, changed: 25}));
    window.removeEventListener('message', hearing);
  });

  test('tells a screen reader which way the newest trade moved a number', async () => {
    tradeHistoryAnswers([]);
    const feed = await standStreaming();
    await aTradeIsCounted(feed);

    broadcast(feed, [tradeFrame(50002, now, '0.10', 'bought')]);

    await waitFor(() => expect(ticked.heardIn(stillTable.cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('says the market didn’t answer when it refuses the recent past', async () => {
    tradeHistoryRefuses();
    await standStreaming();

    expect(await screen.findByRole('status')).toHaveTextContent(refusal);
  });

  test('says the feed stopped when it hangs up', async () => {
    tradeHistoryAnswers([]);
    const feed = await standStreaming();

    hangUp(feed);

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('The feed stopped. Reload to try again.'));
  });

  test('after the market refuses the recent past, counts only the trades that stream in', async () => {
    tradeHistoryRefuses();
    const feed = await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('says the market didn’t answer once, however many trades arrive after', async () => {
    tradeHistoryRefuses();
    const feed = await standStreaming();
    const status = await screen.findByRole('status');
    await waitFor(() => expect(status).toHaveTextContent(refusal));
    const said = status.firstChild;

    await aTradeIsCounted(feed);
    broadcast(feed, [tradeFrame(50002, now, '0.10', 'bought')]);
    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('2'));

    expect(status.firstChild).toBe(said);
  });

  test('says nothing of the market when it answers', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  test('with no recent past to ask, counts the trades that stream in without waiting, and says nothing', async () => {
    const feed = await standStreaming({...environment, tradeHistory: ''});

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  test('fills its numbers even with no path of a trade above it', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    document.body.innerHTML = liveHtml;
    const thePath = await tradePath.found();
    const withoutThePath = [...document.body.children].filter(part => not(part.contains(thePath)))
      .map(({outerHTML}) => outerHTML);
    await standStreaming(environment, withoutThePath.join(''));

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
  });

  test('holds no grip, no menu and no handle', async () => {
    tradeHistoryAnswers([]);
    await standStreaming();
    const table = await stillTable.found();
    await waitFor(() => expect(table).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.controls()).toEqual([]);
  });

  describe('the path of a trade', () => {
    test('names the five steps of a trade’s path, in order', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();

      expect(await tradePath.stepNames())
        .toEqual(['1 · the socket', '2 · an action', '3 · the store', '4 · a read', '5 · the table']);
    });

    test('tells each step its own line, wherever the page writes it', async () => {
      tradeHistoryAnswers([]);
      document.body.innerHTML = liveHtml;
      const [, action, store] = await tradePath.allSteps();
      action.before(store);
      const feed = await standStreaming(environment, document.body.innerHTML);
      const storeStep = await tradePath.step('3 · the store');
      const actionStep = await tradePath.step('2 · an action');

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(storeStep).toHaveTextContent('2 trades in the last hour'));
      expect(actionStep).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC');
    });

    test('before the first trade, the action waits for one', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();

      expect(await tradePath.step('2 · an action')).toHaveTextContent('waiting for the first trade');
    });

    test('the action names how many trades came together, and the newest', async () => {
      tradeHistoryAnswers([]);
      const feed = await standStreaming();
      const action = await tradePath.step('2 · an action');

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(action).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC'));
    });

    test('the store counts the trades the frame’s own store holds for the last hour', async () => {
      tradeHistoryAnswers([]);
      const feed = await standStreaming();
      const store = await tradePath.step('3 · the store');

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(store).toHaveTextContent('2 trades in the last hour'));
    });

    test('the table counts only the cells that leave their dash once an empty recent past arrives', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();
      const tableStep = await tradePath.step('5 · the table');

      await waitFor(() => expect(tableStep).toHaveTextContent('20 of 30 cells written'));
    });
  });
});

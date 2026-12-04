import {screen, waitFor, within} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {broadcast, Feed, hangUp, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {liveFill} from '../LiveTable/Vanilla';
import {stillTable} from '../__test_support/still-table';
import {ticked} from '../../__test_support/ticked';

const now = 1700000000000;
const refusal = 'The market didn’t answer. Reload to try again.';

const standStreaming = async (exchange = environment, html = liveHtml): Promise<Feed> => {
  const feed = await listeningFeed();
  document.body.innerHTML = html;
  liveFill.into(document, {...exchange, tradeFeed: feed.url});
  await feedIsSubscribed(feed);
  return feed;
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
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this minute').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('tells a screen reader which way the newest trade moved a number', async () => {
    tradeHistoryAnswers([]);
    const feed = await standStreaming();
    broadcast(feed, [tradeFrame(50001, now - 1000, '0.10', 'bought')]);
    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));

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
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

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

    broadcast(feed, [tradeFrame(50001, now - 1000, '0.10', 'bought')]);
    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));
    broadcast(feed, [tradeFrame(50002, now, '0.10', 'bought')]);
    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('2'));

    expect(status.firstChild).toBe(said);
  });

  test('says nothing of the market when it answers', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    await standStreaming();
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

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
    const thePath = screen.getByRole('list', {name: 'The path of a trade'});
    const withoutThePath = [...document.body.children].filter(part => !part.contains(thePath))
      .map(({outerHTML}) => outerHTML);
    await standStreaming(environment, withoutThePath.join(''));

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['4', '3', '1', '0.41', '$50,001.93', '+$3.00']));
  });

  test('holds no grip, no menu and no handle', async () => {
    tradeHistoryAnswers([]);
    await standStreaming();
    await waitFor(async () => expect(await stillTable.found()).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.controls()).toEqual([]);
  });

  describe('the path of a trade', () => {
    const thePath = (): HTMLElement => screen.getByRole('list', {name: 'The path of a trade'});
    const theStep = (name: string): HTMLElement => within(thePath()).getAllByRole('listitem')
      .filter(step => within(step).getByRole('strong').textContent === name)[0];

    test('names the five steps of a trade’s path, in order', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();

      expect(within(thePath()).getAllByRole('listitem').map(step => within(step).getByRole('strong').textContent))
        .toEqual(['1 · the socket', '2 · an action', '3 · the store', '4 · a read', '5 · the table']);
    });

    test('tells each step its own line, wherever the page writes it', async () => {
      tradeHistoryAnswers([]);
      document.body.innerHTML = liveHtml;
      const [, action, store] = within(thePath()).getAllByRole('listitem');
      action.before(store);
      const feed = await standStreaming(environment, document.body.innerHTML);

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(theStep('3 · the store')).toHaveTextContent('2 trades in the last hour'));
      expect(theStep('2 · an action')).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC');
    });

    test('before the first trade, the action waits for one', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();

      expect(theStep('2 · an action')).toHaveTextContent('waiting for the first trade');
    });

    test('the action names how many trades came together, and the newest', async () => {
      tradeHistoryAnswers([]);
      const feed = await standStreaming();

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(theStep('2 · an action')).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC'));
    });

    test('the store counts the trades the frame’s own store holds for the last hour', async () => {
      tradeHistoryAnswers([]);
      const feed = await standStreaming();

      broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

      await waitFor(() => expect(theStep('3 · the store')).toHaveTextContent('2 trades in the last hour'));
    });

    test('the table counts only the cells that leave their dash once an empty recent past arrives', async () => {
      tradeHistoryAnswers([]);
      await standStreaming();

      await waitFor(() => expect(theStep('5 · the table')).toHaveTextContent('20 of 30 cells written'));
    });
  });
});

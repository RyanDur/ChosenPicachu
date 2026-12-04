import {onTestFinished} from 'vitest';
import {screen, waitFor, within} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {liveFill} from '../LiveTable/Vanilla';

const now = 1700000000000;

const theVanillaBuildStreaming = async () => {
  tradeHistoryAnswers([]);
  const feed = await listeningFeed();
  document.body.innerHTML = liveHtml;
  onTestFinished(() => document.body.replaceChildren());
  liveFill.into(document, {...environment, tradeFeed: feed.url});
  await feedIsSubscribed(feed);
  return feed;
};

const theStep = (ordinal: number): HTMLElement =>
  within(screen.getByRole('list', {name: 'The path of a trade'})).getAllByRole('listitem')[ordinal - 1];

describe('the path of a trade, in the vanilla build', () => {
  test('names the five steps of a trade’s path, in order', async () => {
    await theVanillaBuildStreaming();

    expect(within(screen.getByRole('list', {name: 'The path of a trade'})).getAllByRole('listitem')
      .map(step => within(step).getByRole('strong').textContent))
      .toEqual(['1 · the socket', '2 · an action', '3 · the store', '4 · a read', '5 · the table']);
  });

  test('before the first trade, the action waits for one', async () => {
    await theVanillaBuildStreaming();

    expect(theStep(2)).toHaveTextContent('waiting for the first trade');
  });

  test('the action names how many trades came together, and the newest', async () => {
    const feed = await theVanillaBuildStreaming();

    broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

    await waitFor(() => expect(theStep(2)).toHaveTextContent('tradesArrived: 2 trades, the newest a buy of 0.2 BTC'));
  });

  test('the store counts the trades the frame’s own store holds for the last hour', async () => {
    const feed = await theVanillaBuildStreaming();

    broadcast(feed, [tradeFrame(50001, now - 1, '0.1', 'sold'), tradeFrame(50002, now, '0.2', 'bought')]);

    await waitFor(() => expect(theStep(3)).toHaveTextContent('2 trades in the last hour'));
  });

  test('the table counts only the cells that leave their dash once an empty recent past arrives', async () => {
    await theVanillaBuildStreaming();

    await waitFor(() => expect(theStep(5)).toHaveTextContent('20 of 30 cells written'));
  });
});

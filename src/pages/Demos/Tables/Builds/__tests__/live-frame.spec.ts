import {screen, waitFor, within} from '@testing-library/react';
import {environment} from '@transport';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, Feed, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {liveFill} from '../LiveTable/Vanilla';
import {stillTable} from '../__test_support/still-table';
import {ticked} from '../../__test_support/ticked';

const now = 1700000000000;
const refusal = 'The market didn’t answer. Reload to try again.';

const standStreaming = async (): Promise<Feed> => {
  const feed = await listeningFeed();
  document.body.innerHTML = liveHtml;
  liveFill.into(document, {...environment, tradeFeed: feed.url});
  await feedIsSubscribed(feed);
  return feed;
};

const cellAt = (lookback: string, measure: string): HTMLElement =>
  within(screen.getByRole('row', {name: new RegExp(`^${lookback}`)})).getAllByRole('cell')[
    stillTable.columnNames().indexOf(measure) - 1];

describe('the live frame', () => {
  test('keeps its dashes, and says it is busy, until the recent past arrives', async () => {
    tradeHistoryKeepsQuiet();
    await standStreaming();

    expect(await stillTable.found()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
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

    await waitFor(() => expect(ticked.heardIn(cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('says under the table that the market didn’t answer when it refuses the recent past', async () => {
    tradeHistoryRefuses();
    await standStreaming();

    expect(await screen.findByText(refusal)).toBeInTheDocument();
  });
});

import {onTestFinished} from 'vitest';
import {render, screen, waitFor, within} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';
import {ticked} from '../../__test_support/ticked';
import {LiveTable} from '../LiveTable';
import {stillTable} from '../__test_support/still-table';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {tableShape} from '../../Frame/__test_support';

const now = 1700000000000;

const theLiveTableStreaming = async () => {
  const feed = await listeningFeed();
  render(<TestApp at="/" feed={feed}><Trading><LiveTable/></Trading></TestApp>);
  await feedIsSubscribed(feed);
  return feed;
};

const cellAt = (lookback: string, measure: string): HTMLElement =>
  within(screen.getByRole('row', {name: new RegExp(`^${lookback}`)})).getAllByRole('cell')[
    stillTable.columnNames().indexOf(measure) - 1];

describe('the live table', () => {
  test('stands in a region named for it', async () => {
    tradeHistoryAnswers([]);
    await theLiveTableStreaming();

    expect(within(screen.getByRole('region', {name: 'the live table'})).getByRole('table', {name: 'Totals by lookback'}))
      .toBeInTheDocument();
  });

  test('waits, with a dash in each cell, until the recent past arrives', async () => {
    tradeHistoryKeepsQuiet();
    await theLiveTableStreaming();

    expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('its numbers change as trades arrive', async () => {
    tradeHistoryAnswers([]);
    const feed = await theLiveTableStreaming();
    await waitFor(() => expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this minute').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('tells a screen reader which way the newest trade moved a number', async () => {
    tradeHistoryAnswers([]);
    const feed = await theLiveTableStreaming();
    broadcast(feed, [tradeFrame(50001, now - 1000, '0.10', 'bought')]);
    await waitFor(() => expect(ticked.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));

    broadcast(feed, [tradeFrame(50002, now, '0.10', 'bought')]);

    await waitFor(() => expect(ticked.heardIn(cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('while it waits, Vanilla stands the same table React renders', async () => {
    tradeHistoryKeepsQuiet();
    const {unmount} = render(<TestApp at="/"><Trading><LiveTable/></Trading></TestApp>);
    await stillTable.found();
    const react = tableShape.read(document.body);
    unmount();
    onTestFinished(() => {
      document.body.innerHTML = '';
    });

    document.body.innerHTML = liveHtml;

    expect(tableShape.read(document.body)).toEqual(react);
  });

  test('holds no grip, no menu and no handle', async () => {
    tradeHistoryAnswers([]);
    await theLiveTableStreaming();

    expect(stillTable.controls()).toEqual([]);
  });
});

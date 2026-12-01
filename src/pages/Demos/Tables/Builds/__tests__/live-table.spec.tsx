import {onTestFinished} from 'vitest';
import {FC, useEffect} from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import {arrangements} from '@components/DragSortableTable/model';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryAnswers, tradeHistoryKeepsQuiet, tradeHistoryRefuses} from '@__test_support/server';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {broadcast, hangUp, listeningFeed, tradeFrame} from '@pages/Demos/__test_support/feed';
import {Trading, useMarketDispatch} from '@pages/Demos/Market/Trading';
import {recentTradesNewestFirst} from '@pages/Demos/__test_support/history';
import {ticked} from '../../__test_support/ticked';
import {LiveTable} from '../LiveTable';
import {LiveTableInItsWorld} from '../../LiveTableInItsWorld';
import {stillTable} from '../__test_support/still-table';
import liveHtml from '../LiveTable/Vanilla/live-table.html?raw';
import {tableShape} from '../../Frame/__test_support';

const now = 1700000000000;

const theLiveTableStreaming = async (environment: {tradeHistory?: string} = {}) => {
  const feed = await listeningFeed();
  render(<TestApp at="/" feed={feed} environment={environment}><Trading><LiveTableInItsWorld/></Trading></TestApp>);
  await feedIsSubscribed(feed);
  return feed;
};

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

    await waitFor(() => expect(ticked.heardIn(stillTable.cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('after the market refuses the recent past, counts only the trades that stream in', async () => {
    tradeHistoryRefuses();
    const feed = await theLiveTableStreaming();
    await waitFor(() => expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false'));

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('with no recent past to ask, counts the trades that stream in without waiting', async () => {
    const feed = await theLiveTableStreaming({tradeHistory: ''});

    broadcast(feed, [tradeFrame(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(ticked.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
    expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false');
  });

  test('keeps its lookbacks in their order when another table on the market moves a row', async () => {
    tradeHistoryAnswers([]);
    const MovesTheSession: FC = () => {
      const dispatch = useMarketDispatch();
      useEffect(() => dispatch(arrangements.rowMoved('session', 0, ['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session'])), [dispatch]);
      return null;
    };
    render(<TestApp at="/"><Trading><MovesTheSession/><LiveTableInItsWorld/></Trading></TestApp>);
    await waitFor(() => expect(screen.getByRole('table', {name: 'Totals by lookback'})).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.rowNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
  });

  test('in React, tells a hang-up once, in the banner, and not under the table', async () => {
    tradeHistoryAnswers([]);
    const feed = await theLiveTableStreaming();

    hangUp(feed);

    expect(await screen.findByRole('alert')).toHaveTextContent('the live feed hung up mid-stream');
    expect(screen.queryByText('The feed stopped. Reload to try again.')).not.toBeInTheDocument();
  });

  test('as the Vanilla frame’s stand-in, keeps part 4’s dashes though the page’s store has the recent past', async () => {
    tradeHistoryAnswers(recentTradesNewestFirst);
    render(<TestApp at="/"><Trading><LiveTableInItsWorld/><LiveTable/></Trading></TestApp>);
    const [fed, standIn] = screen.getAllByRole('table', {name: 'Totals by lookback'});
    await waitFor(() => expect(fed).toHaveAttribute('aria-busy', 'false'));

    expect(within(standIn).getAllByRole('cell').map(cell => cell.textContent)).toEqual(Array(30).fill('—'));
    expect(standIn).toHaveAttribute('aria-busy', 'true');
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

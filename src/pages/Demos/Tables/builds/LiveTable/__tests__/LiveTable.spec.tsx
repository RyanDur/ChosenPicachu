import {onTestFinished} from 'vitest';
import {FC, useEffect} from 'react';
import {render, waitFor} from '@testing-library/react';
import {arrangements} from '@components/DragSortableTable/model';
import {TestApp} from '@__test_support/TestApp';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {demosPage} from '@pages/Demos/__test_support';
import {standInFeed, feedFrames, tradeHistoryRows} from '@components/market/__test_support';
import {useMarketDispatch} from '@components/market/Trading';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {tickedCell} from '../../../__test_support/tickedCell';
import {LiveTable} from '../LiveTable';
import {LiveTableBuild} from '../LiveTableBuild';
import {stillTable} from '../../StillTable/__test_support/stillTable';
import liveHtml from '../vanilla/live-table.html?raw';
import {tableShape} from '../../../frame/__test_support';

const now = 1700000000000;

const theLiveTableStreaming = async (environment: {tradeHistory?: string} = {}) => {
  const feed = await standInFeed.listens();
  render(<TestApp at="/" feed={feed} environment={environment}><LiveMarket><LiveTableBuild/></LiveMarket></TestApp>);
  await standInFeed.waitsForASubscriber(feed);
  return feed;
};

describe('the live table', () => {
  test('stands in a region named for it', async () => {
    standInTradeHistory.answers([]);
    await theLiveTableStreaming();

    expect(stillTable.inTheLiveRegion())
      .toBeInTheDocument();
  });

  test('waits, with a dash in each cell, until the recent past arrives', async () => {
    standInTradeHistory.keepsQuiet();
    await theLiveTableStreaming();

    expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'true');
    expect(stillTable.numbersOf('this hour')).toEqual(['—', '—', '—', '—', '—', '—']);
  });

  test('its numbers change as trades arrive', async () => {
    standInTradeHistory.answers([]);
    const feed = await theLiveTableStreaming();
    await waitFor(() => expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'false'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this minute').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('tells a screen reader which way the newest trade moved a number', async () => {
    standInTradeHistory.answers([]);
    const feed = await theLiveTableStreaming();
    standInFeed.broadcast(feed, [feedFrames.trade(50001, now - 1000, '0.10', 'bought')]);
    await waitFor(() => expect(tickedCell.numberIn(stillTable.numberAt('this minute', 'trades'))).toBe('1'));

    standInFeed.broadcast(feed, [feedFrames.trade(50002, now, '0.10', 'bought')]);

    await waitFor(() => expect(tickedCell.heardIn(stillTable.cellAt('this minute', 'trades'))).toBe('up'));
  });

  test('after the market refuses the recent past, counts only the trades that stream in', async () => {
    standInTradeHistory.refuses();
    const feed = await theLiveTableStreaming();
    await waitFor(() => expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'false'));

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
  });

  test('with no recent past to ask, counts the trades that stream in without waiting', async () => {
    const feed = await theLiveTableStreaming({tradeHistory: ''});

    standInFeed.broadcast(feed, [feedFrames.trade(50001, now, '0.10', 'bought')]);

    await waitFor(() => expect(stillTable.numbersOf('this hour').map(tickedCell.numberIn))
      .toEqual(['1', '1', '0', '0.10', '$50,001.00', '+$0.00']));
    expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'false');
  });

  test('keeps its lookbacks in their order when another table on the market moves a row', async () => {
    standInTradeHistory.answers([]);
    const SessionMover: FC = () => {
      const dispatch = useMarketDispatch();
      useEffect(() => dispatch(arrangements.rowMoved({row: 'session', to: 0, standing: ['minute', 'five-minutes', 'fifteen-minutes', 'hour', 'session']})), [dispatch]);
      return null;
    };
    render(<TestApp at="/"><LiveMarket><SessionMover/><LiveTableBuild/></LiveMarket></TestApp>);
    await waitFor(() => expect(stillTable.drawn()).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.rowNames()).toEqual(['this minute', 'last 5 minutes', 'last 15 minutes', 'this hour', 'session']);
  });

  test('in React, tells a hang-up once, in the banner, and not under the table', async () => {
    standInTradeHistory.answers([]);
    const feed = await theLiveTableStreaming();

    standInFeed.hangUp(feed);

    expect(await demosPage.findAlert()).toHaveTextContent('the live feed hung up mid-stream');
    expect(demosPage.saysIfAny('The feed stopped. Reload to try again.')).not.toBeInTheDocument();
  });

  test('as the Vanilla frame’s stand-in, keeps part 4’s dashes though the page’s store has the recent past', async () => {
    standInTradeHistory.answers(tradeHistoryRows);
    render(<TestApp at="/"><LiveMarket><LiveTableBuild/><LiveTable/></LiveMarket></TestApp>);
    const [fed, standIn] = stillTable.everyOne();
    await waitFor(() => expect(fed).toHaveAttribute('aria-busy', 'false'));

    expect(stillTable.numbersIn(standIn)).toEqual(Array(30).fill('—'));
    expect(standIn).toHaveAttribute('aria-busy', 'true');
  });

  test('while it waits, Vanilla stands the same table React renders', async () => {
    standInTradeHistory.keepsQuiet();
    const {unmount} = render(<TestApp at="/"><LiveMarket><LiveTable/></LiveMarket></TestApp>);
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
    standInTradeHistory.answers([]);
    await theLiveTableStreaming();

    expect(stillTable.controls()).toEqual([]);
  });
});

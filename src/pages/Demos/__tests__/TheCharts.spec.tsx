import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {
  chartPageAt, demoPage, demosAt, demoTabs, feedIsLive, feedIsSubscribed, pageFoot, partsIndex
} from '@pages/Demos/__test_support';
import {render, waitFor} from '@testing-library/react';
import {
  broadcast,
  hangUp,
  listeningFeed,
  nonTradeFrame,
  tradeFrame,
  tradeFrameWith
} from '@pages/Demos/__test_support/feed';
import {chartChooser, chartsDesk, theWorkspacePart} from '@pages/Demos/Charts/__test_support';
import {format} from 'date-fns';
import {tradeHistoryRefuses} from '@__test_support/server';
import {blurFocusOnMoves} from '@__test_support/focus';
import {appAddress} from '@__test_support/address';
import {outOfReadingOrder} from '@__test_support/reading-order';

describe('a list of charts', () => {
  test('the trader starts with one chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findChart('Price line')).toBeVisible();
    expect(chartsDesk.missingChart('Candles')).not.toBeInTheDocument();
  });

  test('an address with a name the page doesn’t know and a repeat seats each chart it knows once', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect((await chartsDesk.findDoorways()).map(doorway => doorway.textContent))
      .toEqual(['Draw the pie in part 1', 'Draw the candles in part 1']);
  });

  test('an address with a name the page doesn’t know and a repeat says what the page left out', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await theWorkspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\. Pie was already on the desk\.$/);
  });

  test('what the page left out is read after the charts', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,bogus')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const told = await theWorkspacePart.lineLabeled('What the page left out:');
    expect(outOfReadingOrder([await chartsDesk.findChartList(), told])).toEqual([]);
  });

  test('an address naming no chart the page knows says the price line stands in', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=bogus')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await theWorkspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\. No chart was left, so the page shows the price line\.$/);
  });

  test('an address with a period the chart doesn’t have says the chart shows the hour', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles:decade')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await theWorkspacePart.lineLabeled('What the page left out:'))
      .toHaveTextContent(/^What the page left out: Candles has no “decade” period, so it shows the hour\.$/);
  });

  test('an address giving a period to a chart that has none says it has no periods', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await theWorkspacePart.lineLabeled('What the page left out:')).toHaveTextContent(/^What the page left out: Pie has no periods\.$/);
  });

  test('an address naming each chart once says nothing was left out', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findDoorways();

    expect(chartsDesk.leftOutShown()).not.toBeInTheDocument();
  });

  test('the trader can add a chart, and it goes to the front of the list', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Candles');

    const candles = await chartsDesk.findChart('Candles');
    const price = chartsDesk.chart('Price line');
    expect(candles.compareDocumentPosition(price)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('each chart card names itself in the heading outline, under the desk', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(chartsDesk.titleIn(await chartsDesk.findChart('Candles'), 'Candles', 4)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Price line'), 'Price line', 4)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Pressure'), 'Pressure', 4)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Pie'), 'Pie', 4)).toBeInTheDocument();
  });

  test('the trader can remove a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.removeFirst();

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(await chartsDesk.findChart('Candles')).toBeVisible();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the last chart can be neither removed nor moved', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.removeOnOffer()).not.toBeInTheDocument();
    expect(chartsDesk.gripOnOffer()).not.toBeInTheDocument();
  });

  test('a chart walked by keyboard takes the focus with it', async () => {
    blurFocusOnMoves();
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'ArrowDown');

    const candles = chartsDesk.chart('Candles');
    expect(candles.compareDocumentPosition(chartsDesk.chart('Price line')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(chartsDesk.doorway('Price line')).toHaveFocus();
  });

  test('ArrowUp moves a chart up one place and focus stays on it', async () => {
    blurFocusOnMoves();
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Candles', 'ArrowUp');

    const candles = chartsDesk.chart('Candles');
    expect(candles.compareDocumentPosition(chartsDesk.chart('Price line')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(chartsDesk.doorway('Candles')).toHaveFocus();
  });

  test('a chart keeps the period chosen for it when the charts are reordered', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    await chartsDesk.choosePeriod('price', 'day');
    await chartsDesk.findPeriodShown('price', 'day');

    await chartsDesk.keys('Price line', 'ArrowDown');

    expect(await chartsDesk.findPeriodShown('price', 'day')).toBeInTheDocument();
    expect(demoPage.urlSearch()).toHaveTextContent(/^\?demos-charts=candles,price:day$/);
  });

  test('a chart walked by keyboard says where it landed', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'ArrowDown');

    expect(chartsDesk.deskReport()).toHaveTextContent('Price line moved to 2 of 2');
  });

  test('the delete key removes a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Delete');

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the backspace key removes a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Backspace');

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the chart that takes the seat of a chart deleted by its key takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Delete');

    expect(chartsDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart that takes the seat of a chart removed by its button takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.removeFirst();

    expect(chartsDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart after a deleted middle chart takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.doorway('Pie')).toHaveFocus();
  });

  test('the chart that is now last takes the focus when the last chart is deleted', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.doorway('Price line')).toHaveFocus();
  });

  test('a chart moved after a removal keeps the focus the trader gave it', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    await chartsDesk.keys('Price line', 'Delete');

    await chartsDesk.keys('Pie', 'ArrowUp');

    await waitFor(() => expect(chartsDesk.deskReport()).toHaveTextContent('Pie moved to 1 of 2'));
    expect(chartsDesk.doorway('Pie')).toHaveFocus();
  });

  test('the delete key leaves the last chart standing', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.chart('Candles')).toBeVisible();
  });

  test("a finger pressed on a chart's grip readies the chart to be moved, and lifted leaves it at rest", async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    const finger = chartsDesk.fingerOn('Price line');

    await finger.press();
    expect(chartsDesk.place('Price line')).toHaveAttribute('draggable', 'true');

    await finger.lift();
    expect(chartsDesk.place('Price line')).not.toHaveAttribute('draggable', 'true');
  });

  test('a chart is a doorway to the first part, building that chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Price line');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartChooser.chosen()).toHaveAccessibleName('the price line');
  });

  test('enter on a chart opens the first part, building that chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Enter');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartChooser.chosen()).toHaveAccessibleName('candles');
  });

  test('the trader can add the pressure chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pressure');

    expect(await chartsDesk.findChart('Pressure')).toBeVisible();
  });

  test('the pressure chart is a doorway to the first part, building the pressure', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Pressure');

    await chartsDesk.open('Pressure');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
    expect(await chartChooser.chosen()).toHaveAccessibleName('pressure');
  });

  test('the charts travel in the url, one of each kind', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles,price,price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findChart('Candles')).toBeVisible();
    expect(chartsDesk.chartsNamed('Price line')).toHaveLength(1);
  });

  test('the add menu offers only what the desk lacks', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.offered('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.offered('Candles')).not.toBeInTheDocument();
    expect(chartsDesk.offered('Pressure')).not.toBeInTheDocument();
  });

  test('a full desk offers no add menu', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles,pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pie');

    await chartsDesk.findChart('Pie');
    expect(chartsDesk.addMenu()).not.toBeInTheDocument();
  });

  test('a pie added after trades arrive starts with their shares', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsLive(feed);
    broadcast(feed, [tradeFrame(50000, 1700000000000, '0.01', 'bought'), tradeFrame(50001, 1700000000500, '0.03', 'sold')]);
    await chartsDesk.findOnPriceCard('$50,001.00');

    await chartsDesk.addChart('Pie');

    const legend = await chartsDesk.findPieLegend();
    expect(legend).toHaveTextContent('25% bought');
    expect(legend).toHaveTextContent('75% sold');
  });

  test('a report goes quiet when Back takes the desk away from it, and Forward does not bring it back', async () => {
    const feed = await listeningFeed();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    await chartsDesk.addChart('Pie');
    await chartsDesk.findChart('Pie');
    await appAddress.back();
    await waitFor(() => expect(chartsDesk.deskReport()).toBeEmptyDOMElement());

    await appAddress.forward();

    await chartsDesk.findChart('Pie');
    expect(chartsDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('a report goes quiet for good, so going Back twice to the desk it was made on does not bring it back', async () => {
    const feed = await listeningFeed();
    render(<TestApp cameFrom="/" at={chartPageAt('the-workspace', '?demos-charts=candles,price')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');
    await chartsDesk.addChart('Pie');
    await chartsDesk.findChart('Pie');
    await chartsDesk.removeFirst();
    await waitFor(() => expect(chartsDesk.deskReport()).toHaveTextContent('Pie removed'));
    await appAddress.back();
    await chartsDesk.findChart('Pie');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-charts=candles,price$/));
    expect(chartsDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('a period choice says nothing in the desk report', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    await chartsDesk.addChart('Pie');
    await chartsDesk.findChart('Pie');

    await chartsDesk.choosePeriod('price', 'day');

    await chartsDesk.findPeriodShown('price', 'day');
    expect(chartsDesk.deskReport()).toBeEmptyDOMElement();
  });

  test('an added chart says so', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pie');

    await chartsDesk.findChart('Pie');
    expect(chartsDesk.deskReport()).toHaveTextContent('Pie added');
  });

});

describe('the demos page', () => {
  describe('live trades', () => {
    test('the user watches the latest trades stream in, newest last, measured from the first minute’s close', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [
        tradeFrame(50000),
        tradeFrame(50001, 1700000000500),
        ...[50002, 50003, 50004, 50005].map(price => tradeFrame(price, 1700000060000))
      ]);
      expect(await chartsDesk.findOnPriceCard('$50,005.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$4.00')).toBeVisible();
    });

    test('trades gathered before the user opens the workspace are already waiting', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('accordions')} feed={feed}/>);

      await feedIsSubscribed(feed);
      broadcast(feed, [tradeFrame(50001)]);
      await demoTabs.open('Charts');
      await partsIndex.follow('The workspace');
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    });

    test('leaving the charts tab and returning to the workspace keeps the stream alive', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      const opened = feed.connections();
      await demoTabs.open('Accordions');
      await demoTabs.open('Charts');
      await partsIndex.follow('The workspace');
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(feed.connections()).toBe(opened);
    });

    test('a connected feed tells the user the stream is live', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
      await feedIsSubscribed(feed);

      await waitFor(() => expect(chartsDesk.feedStatus()).toHaveTextContent(/^live$/));
    });

    test('frames that are not trades never reach the user', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, ['not even json', nonTradeFrame(99999), tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$0.00')).toBeVisible();
    });

    test('a refused feed tells the user the stream is unavailable', async () => {
      const feed = await listeningFeed(true);

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await waitFor(() =>
        expect(chartsDesk.feedStatus()).toHaveTextContent('live feed unavailable'));
      expect(chartsDesk.trouble('the live feed refused the handshake')).toBeInTheDocument();
    });

    test('a trade history that cannot be loaded tells the user', async () => {
      tradeHistoryRefuses();
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      expect(await chartsDesk.findTrouble('the trade history is having trouble')).toBeInTheDocument();
    });

    test('the user sees the price trend drawn from every recent minute', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [50001, 50002, 50003, 50004, 50005]
        .map((price, minute) => tradeFrame(price, 1700000000000 + minute * 60000)));
      await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
    });

    test('the charts explain what they show', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
      await feedIsSubscribed(feed);

      await chartsDesk.findChart('Candles');
      const price = chartsDesk.explanationOf('Price line');
      const candles = chartsDesk.explanationOf('Candles');
      expect(price).not.toBeVisible();
      expect(candles).not.toBeVisible();

      await chartsDesk.explain('Price line');
      await chartsDesk.explain('Candles');

      expect(price).toBeVisible();
      expect(candles).toBeVisible();
    });

    test('the trades in a minute become one candle', async () => {
      const feed = await listeningFeed();
      const bucketStart = 1700000000000;

      render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=candles')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [
        tradeFrame(50001, bucketStart, '0.01'),
        tradeFrame(50003, bucketStart + 1000, '0.02'),
        tradeFrame(50002, bucketStart + 2000, '0.01'),
        tradeFrame(50004, bucketStart + 60000, '0.03'),
        tradeFrame(50000, bucketStart + 61000, '0.01')
      ]);
      await waitFor(() => expect(chartsDesk.drawnCandles()).toBe(2));
    });

    test('the chart tells the user its price and time range', async () => {
      const feed = await listeningFeed();
      const tenMinutes = 600000;
      const firstTradedAt = Math.ceil(1700000000000 / tenMinutes) * tenMinutes;

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [50001, 50002, 50003, 50004, 50005]
        .map((price, index) => tradeFrame(price, firstTradedAt + index * tenMinutes)));
      expect(await chartsDesk.findOnPriceCard('$50,005')).toBeVisible();
      expect(chartsDesk.onPriceCard('$50,003')).toBeVisible();
      expect(chartsDesk.onPriceCard('$50,001')).toBeVisible();
      expect(chartsDesk.onPriceCard('5 candles · 1m each')).toBeVisible();
      const ticks = chartsDesk.priceTicks();
      expect(ticks.map(tick => tick.textContent))
        .toEqual([0, 1, 2, 3, 4].map(step => format(firstTradedAt + step * tenMinutes, 'HH:mm')));
    });

    test('a feed that dies mid-stream tells the user, keeping the last trades', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      hangUp(feed);
      await waitFor(() =>
        expect(chartsDesk.feedStatus()).toHaveTextContent('live feed unavailable'));
      expect(chartsDesk.onPriceCard('$50,001.00')).toBeVisible();
      expect(chartsDesk.trouble('the live feed hung up mid-stream')).toBeInTheDocument();
    });

    test('a trade whose price is not a number never reaches the user', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [tradeFrameWith({price: 'not a number', id: 900042}), tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$0.00')).toBeVisible();
    });

    test('leaving the page closes the socket', async () => {
      const feed = await listeningFeed();

      const {unmount} = render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);

      await feedIsLive(feed);
      await waitFor(() => expect(feed.clients.size).toBe(1));
      unmount();
      await waitFor(() => expect(feed.clients.size).toBe(0));
    });
  });
});

describe('the charts’ headings', () => {
  test('should title the workspace’s desk as an exhibit', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findTitle('A desk of charts, kept in the address', 3)).toBeInTheDocument();
  });

  test('should say Bitcoin, live: every BTC-USD trade on Coinbase on the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace', '?demos-charts=price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(chartsDesk.saidIn(await chartsDesk.findDesk(), 'Bitcoin, live: every BTC-USD trade on Coinbase')).toBeInTheDocument();
  });
});

describe('the charts tab’s introduction', () => {
  test('should say what it assumes from earlier tabs, linking each tab it names', async () => {
    render(<TestApp at={demosAt('charts')}/>);

    expect(await demoTabs.assumedLinks('Charts')).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/the-same-moves-from-the-keyboard/`]
    ]);
  });
});

describe('a chart part’s foot', () => {
  test('should lead back from the workspace to grouping trades into buckets', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartsDesk.findTitle('The workspace', 2);

    await pageFoot.follow('Previous: 4. Group trades into buckets, and let the script set the numbers');

    expect(await appAddress.movedOnFrom(chartPageAt('the-workspace'))).toBe(chartPageAt('group-trades-into-buckets'));
  });

  test('should lead on from the workspace, the last part, to the tables tab', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartsDesk.findTitle('The workspace', 2);

    await pageFoot.follow('Next tab: Tables');

    expect(await appAddress.movedOnFrom(chartPageAt('the-workspace'))).toBe(demosAt('tables'));
  });
});

describe('the workspace’s doorways', () => {
  test('should take the reader through the price line doorway to the first part, building the price line and carrying the desk', async () => {
    const feed = await listeningFeed();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Price line');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=price'));
  });

  test('should take the reader through the candles doorway to the first part, building the candles and carrying the desk', async () => {
    const feed = await listeningFeed();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Candles');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=candles'));
  });

  test('should take the reader through the pressure doorway to the first part, building the pressure and carrying the desk', async () => {
    const feed = await listeningFeed();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Pressure');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=pressure'));
  });

  test('should take the reader through the pie doorway to the first part, building the pie and carrying the desk', async () => {
    const feed = await listeningFeed();
    const desk = chartPageAt('the-workspace', '?demos-charts=price,candles,pressure,pie');
    render(<TestApp at={desk} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Pie');

    expect(await appAddress.movedOnFrom(desk))
      .toBe(demosAt('charts', '?demos-charts=price,candles,pressure,pie&demos-builds=pie'));
  });
});

describe('the links to other tabs', () => {
  test('should link each tab it names to that tab', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const tab = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['z-index tab', `${Paths.demos}z-index/`]
    ]);
  });

});

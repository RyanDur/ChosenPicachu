import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {chartPageAt, demoPage, demosAt, demoTabs, feedIsLive, feedIsSubscribed, pageFoot} from '@pages/Demos/__test_support';
import {render, waitFor} from '@testing-library/react';
import {
  broadcast,
  hangUp,
  listeningFeed,
  nonTradeFrame,
  tradeFrame,
  tradeFrameWith
} from '@pages/Demos/__test_support/feed';
import {chartsDesk} from '@pages/Demos/Charts/__test_support';
import {recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {format} from 'date-fns';
import {tradeHistoryRefuses} from '@__test_support/server';
import {blurFocusOnMoves} from '@__test_support/focus';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {paragraphOpening} from '@__test_support/paragraph';

describe('a list of charts', () => {
  test('the trader starts with one chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findChart('Price line')).toBeVisible();
    expect(chartsDesk.missingChart('Candles')).not.toBeInTheDocument();
  });

  test('an address with a name the page doesn’t know and a repeat seats each chart it knows once', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect((await chartsDesk.findDoorways()).map(doorway => doorway.textContent))
      .toEqual(['Pie tutorial', 'Candles tutorial']);
  });

  test('an address with a name the page doesn’t know and a repeat says what the page left out', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie,bogus,pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findLeftOut())
      .toHaveTextContent(/^What the page left out: “bogus” isn’t a chart\. Pie was already on the desk\.$/);
  });

  test('what the page left out is read after the charts', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie,bogus')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const told = await chartsDesk.findLeftOut();
    expect(outOfReadingOrder([await chartsDesk.findChartList(), told])).toEqual([]);
  });

  test('an address naming no chart the page knows says the price line stands in', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=bogus')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findLeftOut()).toHaveTextContent(
      /^What the page left out: “bogus” isn’t a chart\. No chart was left, so the page shows the price line\.$/
    );
  });

  test('an address with a period the chart doesn’t have says the chart shows the hour', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles:decade')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findLeftOut())
      .toHaveTextContent(/^What the page left out: Candles has no “decade” period, so it shows the hour\.$/);
  });

  test('an address giving a period to a chart that has none says it has no periods', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie:day')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findLeftOut()).toHaveTextContent(/^What the page left out: Pie has no periods\.$/);
  });

  test('an address naming each chart once says nothing was left out', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie,candles:day')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findDoorways();

    expect(chartsDesk.leftOutShown()).not.toBeInTheDocument();
  });

  test('the trader can add a chart, and it goes to the front of the list', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Candles');

    const candles = await chartsDesk.findChart('Candles');
    const price = chartsDesk.chart('Price line');
    expect(candles.compareDocumentPosition(price)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('each chart card names itself in the heading outline, under the desk', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(chartsDesk.titleIn(await chartsDesk.findChart('Candles'), 'Candles', 3)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Price line'), 'Price line', 3)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Pressure'), 'Pressure', 3)).toBeInTheDocument();
    expect(chartsDesk.titleIn(chartsDesk.chart('Pie'), 'Pie', 3)).toBeInTheDocument();
  });

  test('the trader can remove a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.removeFirst();

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(await chartsDesk.findChart('Candles')).toBeVisible();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the last chart can be neither removed nor moved', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.removeOnOffer()).not.toBeInTheDocument();
    expect(chartsDesk.gripOnOffer()).not.toBeInTheDocument();
  });

  test('a chart walked by keyboard takes the focus with it', async () => {
    blurFocusOnMoves();
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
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

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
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

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    await chartsDesk.choosePeriod('price', 'day');
    await chartsDesk.findPeriodShown('price', 'day');

    await chartsDesk.keys('Price line', 'ArrowDown');

    expect(await chartsDesk.findPeriodShown('price', 'day')).toBeInTheDocument();
    expect(demoPage.urlSearch()).toHaveTextContent('charts=candles%2Cprice%3Aday');
  });

  test('a chart walked by keyboard says where it landed', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'ArrowDown');

    expect(chartsDesk.deskReport()).toHaveTextContent('Price line moved to 2 of 2');
  });

  test('the delete key removes a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Delete');

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the backspace key removes a chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Backspace');

    expect(chartsDesk.missingChart('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.deskReport()).toHaveTextContent('Price line removed');
  });

  test('the chart that takes the seat of a chart deleted by its key takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.keys('Price line', 'Delete');

    expect(chartsDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart that takes the seat of a chart removed by its button takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.removeFirst();

    expect(chartsDesk.doorway('Candles')).toHaveFocus();
  });

  test('the chart after a deleted middle chart takes the focus', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.doorway('Pie')).toHaveFocus();
  });

  test('the chart that is now last takes the focus when the last chart is deleted', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.doorway('Price line')).toHaveFocus();
  });

  test('the delete key leaves the last chart standing', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Delete');

    expect(chartsDesk.chart('Candles')).toBeVisible();
  });

  test("a finger pressed on a chart's grip readies the chart to be moved, and lifted leaves it at rest", async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');
    const finger = chartsDesk.fingerOn('Price line');

    await finger.press();
    expect(chartsDesk.place('Price line')).toHaveAttribute('draggable', 'true');

    await finger.lift();
    expect(chartsDesk.place('Price line')).not.toHaveAttribute('draggable', 'true');
  });

  test('should land a saved link that names the workspace story on the charts tab with the story closed', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?graph=workspace')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(recipeFolds.story(chartsDesk.recipe('charts'), 'The trader can lay out the workspace')).not.toHaveAttribute('open');
  });

  test('a chart is a doorway to its own tutorial', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.open('Price line');

    expect(await chartsDesk.findRecipe('price line')).toBeVisible();
  });

  test('enter on a chart opens its tutorial', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Candles');

    await chartsDesk.keys('Candles', 'Enter');

    expect(await chartsDesk.findRecipe('candles')).toBeVisible();
    expect(chartsDesk.chart('Candles')).toBeVisible();
  });

  test('should open the candles story from the candles walkthrough', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const recipe = await chartsDesk.walkThrough('Candles', 'build the candles yourself');

    expect(await recipeFolds.press(recipe, 'The trader can read the same trades as candles')).toHaveAttribute('open');
  });

  test('should fold an open story shut when the trader presses its summary again', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const recipe = await chartsDesk.walkThrough('Candles', 'build the candles yourself');
    await recipeFolds.press(recipe, 'The trader can read the same trades as candles');

    const story = await recipeFolds.press(recipe, 'The trader can read the same trades as candles');

    expect(story).not.toHaveAttribute('open');
    expect(demoPage.urlSearch()).not.toHaveTextContent('graph=candles');
  });

  test('the trader can add the pressure chart', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pressure');

    expect(await chartsDesk.findChart('Pressure')).toBeVisible();
  });

  test("a chart tutorial's outline steps down from its own heading to its first step", async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('price')} feed={feed}/>);

    expect(await chartsDesk.findTitle('Price line tutorial', 2)).toBeInTheDocument();
    expect(chartsDesk.title('let’s build this feature', 3)).toBeInTheDocument();
    expect(chartsDesk.title('The trader can watch the price move, live', 4)).toBeInTheDocument();
    expect(chartsDesk.title('Open a socket, and keep only what decodes', 5)).toBeInTheDocument();
  });

  describe('the price line’s story', () => {
    const priceStory = async (): Promise<HTMLElement> => {
      const feed = await listeningFeed();
      render(<TestApp at={chartPageAt('price')} feed={feed}/>);
      await chartsDesk.findTitle('Price line tutorial', 2);
      return recipeFolds.story(document.body, 'The trader can watch the price move, live');
    };

    test('should link where it glosses class and where it names the combinator to the accordions part that teaches both, leaving the chart’s story behind', async () => {
      await priceStory();
      const remembersTheFold = demosAt('accordions/a-box-remembers-the-fold');

      expect(demoPage.signpostAddresses('A box remembers the fold, and a rule reads it')).toEqual([remembersTheFold, remembersTheFold]);
    });

    test('should head each step with what happens', async () => {
      expect(recipeFolds.stepTitles(await priceStory())).toEqual([
        'Open a socket, and keep only what decodes',
        'Fetch the recent past, and join it to the live trades',
        'Group the live trades into candles',
        'Let the trader choose the period',
        'Turn each candle into a point on the line',
        'Label the prices and the time'
      ]);
    });
  });

  test('should link the pressure chart’s story to the candles chart’s steps', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pressure')} feed={feed}/>);
    await chartsDesk.findTitle('Pressure tutorial', 2);

    expect(demoPage.signpost('the candles chart’s steps')).toHaveAttribute('href', chartPageAt('candles'));
  });

  describe('the candles’ story', () => {
    const candlesStory = async (): Promise<HTMLElement> => {
      const feed = await listeningFeed();
      render(<TestApp at={chartPageAt('candles')} feed={feed}/>);
      await chartsDesk.findTitle('Candles tutorial', 2);
      return recipeFolds.story(document.body, 'The trader can read the same trades as candles');
    };

    test('should head each step with what happens', async () => {
      expect(recipeFolds.stepTitles(await candlesStory())).toEqual([
        'Make the candles the way the price line does',
        'Draw each candle as a body, a wall and a wick',
        'Draw the volume under each candle',
        'Use the same axes'
      ]);
    });
  });

  describe('the pressure chart’s story', () => {
    const pressureStory = async (): Promise<HTMLElement> => {
      const feed = await listeningFeed();
      render(<TestApp at={chartPageAt('pressure')} feed={feed}/>);
      await chartsDesk.findTitle('Pressure tutorial', 2);
      return recipeFolds.story(document.body, 'The trader can see who is driving the move');
    };

    test('should head each step with what happens', async () => {
      expect(recipeFolds.stepTitles(await pressureStory())).toEqual([
        'Sum each minute by who took the trade',
        'Scale both sides by the larger one',
        'Draw the bars, and label them in bitcoin'
      ]);
    });
  });

  describe('the pie’s story', () => {
    const pieStory = async (): Promise<HTMLElement> => {
      const feed = await listeningFeed();
      render(<TestApp at={chartPageAt('pie')} feed={feed}/>);
      await chartsDesk.findTitle('Pie tutorial', 2);
      return recipeFolds.story(document.body, 'The trader can see who owns the session');
    };

    test('should head each step with what happens', async () => {
      expect(recipeFolds.stepTitles(await pieStory())).toEqual([
        'Add up each side',
        'Cut the circle with rotations only',
        'Print each share'
      ]);
    });
  });

  test('the workspace tutorial names its story and steps in the heading outline', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findTitle('The trader can lay out the workspace', 3)).toBeInTheDocument();
    expect(chartsDesk.title('Read the charts from the address', 4)).toBeInTheDocument();
  });

  test('the pressure chart is a doorway to its tutorial', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Pressure');

    await chartsDesk.open('Pressure');

    expect(await chartsDesk.findRecipe('pressure')).toBeVisible();
  });

  test('should open a chart’s tutorial on let’s build this feature and its story', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.titleIn(chartsDesk.page('Price line tutorial'), 'let’s build this feature', 3)).toBeVisible();
    expect(recipeFolds.story(chartsDesk.recipe('price line'), 'The trader can watch the price move, live')).toBeInTheDocument();
  });

  test('should open the pressure story from the pressure walkthrough', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const recipe = await chartsDesk.walkThrough('Pressure', 'build the pressure yourself');

    expect(await recipeFolds.press(recipe, 'The trader can see who is driving the move')).toHaveAttribute('open');
  });

  test('the charts travel in the url, one of each kind', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=candles,price,price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findChart('Candles')).toBeVisible();
    expect(chartsDesk.chartsNamed('Price line')).toHaveLength(1);
  });

  test('the add menu offers only what the desk lacks', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.offered('Price line')).not.toBeInTheDocument();
    expect(chartsDesk.offered('Candles')).not.toBeInTheDocument();
    expect(chartsDesk.offered('Pressure')).not.toBeInTheDocument();
  });

  test('a full desk offers no add menu', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pie');

    await chartsDesk.findChart('Pie');
    expect(chartsDesk.addMenu()).not.toBeInTheDocument();
  });

  test('a pie added after trades arrive starts with their shares', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsLive(feed);
    broadcast(feed, [tradeFrame(50000, 1700000000000, '0.01', 'bought'), tradeFrame(50001, 1700000000500, '0.03', 'sold')]);
    await chartsDesk.findOnPriceCard('$50,001.00');

    await chartsDesk.addChart('Pie');

    const legend = await chartsDesk.findPieLegend();
    expect(legend).toHaveTextContent('25% bought');
    expect(legend).toHaveTextContent('75% sold');
  });

  test('an added chart says so', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    await chartsDesk.addChart('Pie');

    await chartsDesk.findChart('Pie');
    expect(chartsDesk.deskReport()).toHaveTextContent('Pie added');
  });

  test('should open the pie story from the pie walkthrough', async () => {
    const feed = await listeningFeed();

    render(<TestApp at={demosAt('charts', '?charts=pie,price')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const recipe = await chartsDesk.walkThrough('Pie', 'build the pie yourself');

    expect(await recipeFolds.press(recipe, 'The trader can see who owns the session')).toHaveAttribute('open');
  });
});

describe('the demos page', () => {
  describe('live trades', () => {
    test('the user watches the latest trades stream in, newest last, measured from the first minute’s close', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [
        tradeFrame(50000),
        tradeFrame(50001, 1700000000500),
        ...[50002, 50003, 50004, 50005].map(price => tradeFrame(price, 1700000060000))
      ]);
      expect(await chartsDesk.findOnPriceCard('$50,005.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$4.00')).toBeVisible();
    });

    test('the user reaches the charts from the tab strip', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('accordions')} feed={feed}/>);
      await feedIsSubscribed(feed);

      await demoTabs.open('Charts');

      expect(await chartsDesk.findChart('Price line')).toBeVisible();
    });

    test('trades gathered before the user opens the charts are already waiting', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('accordions')} feed={feed}/>);

      await feedIsSubscribed(feed);
      broadcast(feed, [tradeFrame(50001)]);
      await demoTabs.open('Charts');
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
    });

    test('leaving the charts tab and returning keeps the stream alive', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      const opened = feed.connections();
      await demoTabs.open('Accordions');
      await demoTabs.open('Charts');
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(feed.connections()).toBe(opened);
    });

    test('a connected feed tells the user the stream is live', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);
      await feedIsSubscribed(feed);

      await waitFor(() => expect(chartsDesk.feedStatus()).toHaveTextContent(/^live$/));
    });

    test('frames that are not trades never reach the user', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, ['not even json', nonTradeFrame(99999), tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$0.00')).toBeVisible();
    });

    test('a refused feed tells the user the stream is unavailable', async () => {
      const feed = await listeningFeed(true);

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await waitFor(() =>
        expect(chartsDesk.feedStatus()).toHaveTextContent('live feed unavailable'));
      expect(chartsDesk.trouble('the live feed refused the handshake')).toBeInTheDocument();
    });

    test('a trade history that cannot be loaded tells the user', async () => {
      tradeHistoryRefuses();
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      expect(await chartsDesk.findTrouble('the trade history is having trouble')).toBeInTheDocument();
    });

    test('the user sees the price trend drawn from every recent minute', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [50001, 50002, 50003, 50004, 50005]
        .map((price, minute) => tradeFrame(price, 1700000000000 + minute * 60000)));
      await waitFor(() => expect(chartsDesk.drawnPoints()).toBe(5));
    });

    test('the charts explain what they show', async () => {
      const feed = await listeningFeed();

      render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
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

      render(<TestApp at={demosAt('charts', '?charts=candles')} feed={feed}/>);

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

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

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

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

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

      render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      broadcast(feed, [tradeFrameWith({price: 'not a number', id: 900042}), tradeFrame(50001)]);
      expect(await chartsDesk.findOnPriceCard('$50,001.00')).toBeVisible();
      expect(chartsDesk.onPriceCard('+$0.00')).toBeVisible();
    });

    test('leaving the page closes the socket', async () => {
      const feed = await listeningFeed();

      const {unmount} = render(<TestApp at={demosAt('charts')} feed={feed}/>);

      await feedIsLive(feed);
      await waitFor(() => expect(feed.clients.size).toBe(1));
      unmount();
      await waitFor(() => expect(feed.clients.size).toBe(0));
    });
  });
});

describe('the charts’ headings', () => {
  test('should title the tab’s desk as an exhibit', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findTitle('A desk of charts, kept in the address', 2)).toBeInTheDocument();
  });

  test('should title the chart’s exhibit under its tutorial’s title on its own page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(await chartsDesk.findTitle('A line through the closing prices', 3)).toBeInTheDocument();
  });

  test('should say Bitcoin, live: every BTC-USD trade on Coinbase on the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price')} feed={feed}/>);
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
      ['drag sort tab', `${Paths.demos}drag-and-drop/`]
    ]);
  });
});

describe('the charts tab’s tutorial', () => {
  test('should say what each of the six parts listed above it does', async () => {
    render(<TestApp at={demosAt('charts')}/>);
    await demoPage.findTitle('let’s build this feature');

    expect(paragraphOpening(/^We are going to build this site’s live charts/)).toHaveTextContent(new RegExp(
      'Each of the six parts listed above is a page of its own\\. The first draws a line by hand\\. Each of the next '
      + 'four builds one chart from its plan, with the steps that build it from this site’s real code, so what you '
      + 'read is what runs\\. The last puts them together on one desk\\.'));
  });
});

describe('a chart page’s foot', () => {
  test('should lead to the chart before it and the chart after it, by number and title, with the reader’s dials carried', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('candles', '?wears=opacity')} feed={feed}/>);
    await chartsDesk.findTitle('Candles tutorial', 2);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 2. Price line', chartPageAt('price', '?wears=opacity')],
      ['Next: 4. Pressure', chartPageAt('pressure', '?wears=opacity')]
    ]);
  });

  test('should lead back to drawing the chart and on to the next chart from the price line', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await chartsDesk.findTitle('Price line tutorial', 2);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 1. Draw the chart', chartPageAt('draw-the-chart')],
      ['Next: 3. Candles', chartPageAt('candles')]
    ]);
  });

  test('should lead back from the pie to pressure and on to the workspace', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pie')} feed={feed}/>);
    await chartsDesk.findTitle('Pie tutorial', 2);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 4. Pressure', chartPageAt('pressure')],
      ['Next: 6. The workspace', chartPageAt('the-workspace')]
    ]);
  });

  test('should lead back from the workspace, the last part, to the pie and on to the tables tab', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('the-workspace')} feed={feed}/>);
    await chartsDesk.findTitle('The workspace', 2);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 5. Pie', chartPageAt('pie')],
      ['Next tab: Tables', demosAt('tables')]
    ]);
  });
});

describe('the workspace’s doorways', () => {
  test('should link the price line doorway to the price line page, carrying the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.doorway('Price line')).toHaveAttribute('href', chartPageAt('price', '?charts=price%2Ccandles%2Cpressure%2Cpie'));
  });

  test('should link the candles doorway to the candles page, carrying the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.doorway('Candles')).toHaveAttribute('href', chartPageAt('candles', '?charts=price%2Ccandles%2Cpressure%2Cpie'));
  });

  test('should link the pressure doorway to the pressure page, carrying the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.doorway('Pressure')).toHaveAttribute('href', chartPageAt('pressure', '?charts=price%2Ccandles%2Cpressure%2Cpie'));
  });

  test('should link the pie doorway to the pie page, carrying the desk', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts', '?charts=price,candles,pressure,pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    await chartsDesk.findChart('Price line');

    expect(chartsDesk.doorway('Pie')).toHaveAttribute('href', chartPageAt('pie', '?charts=price%2Ccandles%2Cpressure%2Cpie'));
  });
});

describe('the workspace story', () => {
  const workspaceStory = async (): Promise<HTMLElement> => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);
    return recipeFolds.story(await chartsDesk.findFeatureStories(), 'The trader can lay out the workspace');
  };

  test('should head each step with what happens', async () => {
    expect(recipeFolds.stepTitles(await workspaceStory())).toEqual([
      'Read the charts from the address',
      'A chart swaps once the pointer has moved a third of its height',
      'The arrow keys move a chart, and Delete or Backspace removes it',
      'The last chart can’t be removed'
    ]);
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
      ['z-index tab', `${Paths.demos}z-index/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`]
    ]);
  });

  test('should link each term let’s build this feature defines to that part’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const tab = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}z-index/lets-build-this-feature/`)).toEqual([
      ['dispatches', `${Paths.demos}z-index/lets-build-this-feature/`],
      ['reducer', `${Paths.demos}z-index/lets-build-this-feature/`]
    ]);
  });

  test('should link each tab it names to that tab, on the price chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const page = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToTabsIn(page)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each tab it names to that tab, on the candles chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('candles')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const page = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToTabsIn(page)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each tab it names, and each term a tab teaches, to that tab, on the pressure chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const page = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToTabsIn(page)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['Maybe', `${Paths.demos}charts/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should gloss class with the accordions part that teaches it, on the price chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}accordions/a-box-remembers-the-fold/`))
      .toContainEqual(['A box remembers the fold, and a rule reads it', `${Paths.demos}accordions/a-box-remembers-the-fold/`]);
  });

  test('should gloss class with the accordions part that teaches it, on the candles chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('candles')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}accordions/a-box-remembers-the-fold/`))
      .toContainEqual(['A box remembers the fold, and a rule reads it', `${Paths.demos}accordions/a-box-remembers-the-fold/`]);
  });

  test('should gloss class with the accordions part that teaches it, on the pressure chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}accordions/a-box-remembers-the-fold/`))
      .toContainEqual(['A box remembers the fold, and a rule reads it', `${Paths.demos}accordions/a-box-remembers-the-fold/`]);
  });

  test('should gloss class with the accordions part that teaches it, on the pie chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pie')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}accordions/a-box-remembers-the-fold/`))
      .toContainEqual(['A box remembers the fold, and a rule reads it', `${Paths.demos}accordions/a-box-remembers-the-fold/`]);
  });

  test('should gloss class with the accordions part that teaches it, on the tab', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const tab = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}accordions/a-box-remembers-the-fold/`))
      .toContainEqual(['A box remembers the fold, and a rule reads it', `${Paths.demos}accordions/a-box-remembers-the-fold/`]);
  });

  test('should cite the z-index part that teaches a user story, on a chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}z-index/lets-build-this-feature/`))
      .toContainEqual(['Let’s build this feature', `${Paths.demos}z-index/lets-build-this-feature/`]);
  });

  test('should link each tab it names to that tab, on the pie chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pie')} feed={feed}/>);
    await feedIsSubscribed(feed);
    const page = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToTabsIn(page)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each term and each cite of Why the popover wins to its page, on the tab', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={demosAt('charts')} feed={feed}/>);
    await feedIsSubscribed(feed);

    const tab = await demoTabs.arrivedOn('Charts');

    expect(demoPage.linksToPageIn(tab, `${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['event', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });

  test('should link each cite of Why the popover wins to its page, on the price chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('price')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });

  test('should link each cite of Why the popover wins to its page, on the candles chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('candles')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });

  test('should link each cite of Why the popover wins to its page, on the pressure chart’s page', async () => {
    const feed = await listeningFeed();
    render(<TestApp at={chartPageAt('pressure')} feed={feed}/>);
    await feedIsSubscribed(feed);

    expect(demoPage.linksToPageIn(demoPage.wholePage(), `${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });
});

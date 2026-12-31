import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {readerTime} from '@page/pageTime/__test_support';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {feedPauseMilliseconds} from '@pages/Demos/Charts/__test_support';
import {tradeHistoryPart} from '../__test_support/tradeHistoryPart';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';

const pastPage = chartPageAt('join-the-past');
const unfetchedPastPage = chartPageAt('join-the-past', '?demos-past=not-fetched');
const closedConnectionPage = chartPageAt('join-the-past', '?demos-connection=closed');
const typeScriptAlone = chartPageAt('join-the-past', '?demos-request=typescript-alone');
const newMinuteBoxes = ['08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
  '09:00 106 live', '09:01 107 live', '09:02 102 live', '09:03 97 live'];

let steppedTime = readerTime.stepped();

beforeEach(() => {
  steppedTime = readerTime.stepped();
});

describe('the past, then the live trades', () => {
  test('with the past fetched, gives each minute one box, fetched before the live ones begin', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect((await tradeHistoryPart.minutes()).slice(0, 7)).toEqual([
      '08:56 100 fetched', '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
      '09:00 106 live', '09:01 107 live', '09:02 102 live'
    ]);
  });

  test('after the last live box, shows the fetched candles the join cut, marked “fetched, dropped”', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect((await tradeHistoryPart.minutes()).slice(7)).toEqual(['09:00 103 fetched, dropped', '09:01 102 fetched, dropped']);
  });

  test('with TypeScript alone chosen, its own read and cut give each minute one box, fetched before the live ones begin', async () => {
    render(<TestApp at={typeScriptAlone} time={steppedTime.time}/>);

    expect((await tradeHistoryPart.minutes()).slice(0, 7)).toEqual([
      '08:56 100 fetched', '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
      '09:00 106 live', '09:01 107 live', '09:02 102 live'
    ]);
  });

  test('with the past fetched, names the minute where the fetched candles and the live ones meet', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^4 fetched candles, then 3 live ones\. They meet at 09:00\.$/);
  });

  test('with the past not fetched yet, shows only the live boxes', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.minutes()).toEqual(['09:00 106 live', '09:01 107 live', '09:02 102 live']);
  });

  test('with the past not fetched yet, counts only the live candles', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^3 live candles\. Nothing before them has been fetched\.$/);
  });

  test('leaves only the live minutes, and counts only those, when the reader chooses not to fetch the past', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('not fetched yet');

    expect(await tradeHistoryPart.minutes()).toEqual(['09:00 106 live', '09:01 107 live', '09:02 102 live']);
    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^3 live candles\. Nothing before them has been fetched\.$/);
  });

  test('says the drawing holds only live candles when the reader chooses not to fetch the past', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('not fetched yet');

    expect(await tradeHistoryPart.announced()).toHaveTextContent(/^The drawing holds only live candles\.$/);
  });

  test('keeps the reader’s choice of the past in the address', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('not fetched yet');

    expect(await appAddress.movedOnFrom(pastPage)).toBe(unfetchedPastPage);
  });
});

describe('the live trades', () => {
  test('while the connection is open, a trade in a new minute adds a live box on the right, and the oldest leaves '
    + 'from the left', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect((await tradeHistoryPart.minutes()).slice(0, 7)).toEqual(newMinuteBoxes);
  });

  test('while the connection is closed, no box is added as time passes', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 3);

    expect((await tradeHistoryPart.minutes()).slice(0, 7)).toEqual([
      '08:56 100 fetched', '08:57 99 fetched', '08:58 97 fetched', '08:59 100 fetched',
      '09:00 106 live', '09:01 107 live', '09:02 102 live'
    ]);
  });

  test('a trade the reader brings in a new minute adds its live box', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeHistoryPart.bringNextMessage(2);

    expect((await tradeHistoryPart.minutes()).slice(0, 7)).toEqual(newMinuteBoxes);
  });

  test('keeps the reader’s choice of the connection in the address', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('closed');

    expect(await appAddress.movedOnFrom(pastPage)).toBe(closedConnectionPage);
  });

  test('shows what the drawing holds when a trade in a new minute arrives', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^3 fetched candles, then 4 live ones\. They meet at 09:00\.$/);
  });

  test('says nothing new when a trade in a new minute arrives by itself', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeHistoryPart.announced())
      .toHaveTextContent(/^The drawing joins the fetched candles to the live ones\.$/);
  });

  test('says the drawing joins the fetched candles to the live ones when the reader chooses to fetch the past', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('fetched');

    expect(await tradeHistoryPart.announced()).toHaveTextContent(/^The drawing joins the fetched candles to the live ones\.$/);
  });

  test('leaves the drawing unsaid when the reader brings a message, which the feed says', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.bringNextMessage(2);

    expect(await tradeHistoryPart.announced())
      .toHaveTextContent(/^The drawing joins the fetched candles to the live ones\.$/);
  });

  test('counts one fetched candle in the singular, once only one is left in the drawing', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 7);

    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^1 fetched candle, then 6 live ones\. They meet at 09:00\.$/);
  });

  test('says the fetched candles have all left once every candle drawn is live', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 10);

    expect(await tradeHistoryPart.result())
      .toHaveTextContent(/^The fetched candles have all left the drawing\. All 7 candles are live\.$/);
  });

  test('lets a dashed box go once its minute leaves the drawing', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 13);

    expect((await tradeHistoryPart.minutes()).filter(minute => minute.endsWith('fetched, dropped')))
      .toEqual(['09:01 102 fetched, dropped']);
  });

  test('with the past not fetched yet, counts the live candles as they arrive, up to the seven drawn', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.minutes();

    await steppedTime.passes(feedPauseMilliseconds * 13);

    expect(await tradeHistoryPart.result()).toHaveTextContent(/^7 live candles\. Nothing before them has been fetched\.$/);
  });
});

describe('what the part tells the reader', () => {
  test('says the ways a request can fail, and that the second track carries the reason', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('A request has more ways to fail than a message has. It may never reach the '
      + 'exchange, the exchange may refuse it, or the answer may be something we cannot read. We write it in the '
      + 'railway style from part 2, and here the second track carries the reason.')).toBeInTheDocument();
  });

  test('says the count when the reader brings a message, as part 2 does', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.bringNextMessage();

    expect(await tradeHistoryPart.feedAnnouncement())
      .toHaveTextContent(/^10 messages so far: 8 kept as trades, 2 dropped\.$/);
  });

  test('says the count and that nothing more arrives when the reader closes the connection, as part 2 does', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.choose('closed');

    expect(await tradeHistoryPart.feedAnnouncement()).toHaveTextContent(new RegExp('^9 messages so far: 8 kept as trades, '
      + '1 dropped\\. The connection is closed, so nothing more arrives by itself\\.$'));
  });

  test('opens with the trader arriving after the session began', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('The trader arrives mid-session. The left of the chart happened before they came.'))
      .toBeInTheDocument();
  });

  test('with the past fetched, explains which fetched candles the join drops and how many the drawing keeps', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('A fetched candle that opened at or after the first live one is dropped, so no '
      + 'minute is counted twice. The dashed boxes are those. The drawing then keeps the newest 7, so the oldest '
      + 'candles leave from the left as new ones arrive.')).toBeInTheDocument();
  });

  test('with the past not fetched yet, says the drawing holds only live candles until the past is fetched', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('Until the past is fetched, the drawing holds only live candles.'))
      .toBeInTheDocument();
  });

  test('with the past fetched, says what in the drawing is made up, and why two fetched candles overlap the live ones', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.inThisDrawing()).toHaveTextContent('In this drawing: the fetched candles and the live '
      + 'trades are made up. At first, two of the fetched candles cover minutes the live trades also cover, so the '
      + 'join has something to drop.');
  });

  test('should be heard once for a fetch choice, through what the drawing shows alone', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.inThisDrawing();

    await tradeHistoryPart.choose('not fetched yet');

    expect(await tradeHistoryPart.statuses()).toEqual([await tradeHistoryPart.announced()]);
  });

  test('with the past not fetched yet, says only the live trades in the drawing are made up', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.inThisDrawing()).toHaveTextContent(/^In this drawing: the live trades are made up\.$/);
  });

  test('with the past not fetched yet, the foot says the drawing holds only live candles, up to the newest seven', async () => {
    render(<TestApp at={unfetchedPastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('Only live candles, up to the newest 7.')).toBeInTheDocument();
  });

  test('with the past fetched, the foot says the dashed candles stay while their minutes are drawn', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.says('Fetched candles on the left, live ones after them, and the fetched candles the '
      + 'join dropped at the end, dashed, while their minutes are drawn.')).toBeInTheDocument();
  });
});

describe('the listing of the fetch and the join', () => {
  test('runs its steps in order, each with a line saying when it runs', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);
    await tradeHistoryPart.place();

    expect(listings.steps(listings.headed(demosPage.part('The past, then the live trades'),
      listingHeadings.script))).toEqual([
      ['Ask', 'Runs when the page’s script starts, and again each time the reader chooses a period.'],
      ['The chain', 'Runs when the page’s script starts, and again each time the reader chooses a period.'],
      ['Check 1', 'Runs when the page’s script starts, and again each time the reader chooses a period.'],
      ['The type', 'Never runs. Types are checked before the script runs, and are gone when it does.'],
      ['Check 2', 'Runs when the answer arrives.'],
      ['Check 3', 'Runs on every answer the exchange said yes to.'],
      ['Check 4', 'Runs on every body that was JSON.'],
      ['The six numbers', 'Runs once, when the page’s script starts.'],
      ['Name the numbers', 'Runs for every fetched row.'],
      ['Turn the list around', 'Runs on every body that passed all four checks.'],
      ['Use it, or fail', 'Runs once, when the chain ends.'],
      ['Stop', 'Runs when the reader leaves, or asks for the same period again before the answer arrives.'],
      ['The cut', 'Runs each time the chart is drawn.'],
      ['The join', 'Runs each time the chart is drawn.']
    ]);
  });

  test('links the working code on the site to its files on GitHub', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.workingCode()).toEqual([
      ['market/candles/candles.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/candles/candles.ts'],
      ['components/market/coinbaseHistory.ts',
        'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/coinbaseHistory.ts'],
      ['components/market/exchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/exchange.ts'],
      ['transport/http.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/transport/http.ts'],
      ['transport/errorsByStatus.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/transport/errorsByStatus.ts'],
      ['transport/decoded.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/transport/decoded.ts'],
      ['market/candles/periods.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/candles/periods.ts']
    ]);
  });
});

describe('the join the past part', () => {
  test('tells each period’s candle size as a part of the page, by its heading', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.periodListing()).toBeVisible();
  });

  test('sends the reader from the last hour, day or week to each period’s candle size', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.follow('the last hour, day or week');

    expect(appAddress.fragment()).toBe('#each-periods-candle-size');
  });

  test('sends the reader from where the trader picks the period to the workspace, which tells the menu', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await demosPage.followIn(await tradeHistoryPart.periodListing(), 'picks the period');

    expect(await demosPage.findTitle('The workspace')).toBeInTheDocument();
    expect(appAddress.shown()).toBe(chartPageAt('the-workspace'));
  });

  test('says under each piece of the code that holds the periods what it means, and when it runs', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.periodListingSteps()).toEqual([
      ['The types', 'Never runs. Types are checked before the script runs, and are gone when it does.'],
      ['Each period has a length of time and a bucket length for a candle', 'Runs once, when the page’s script starts.'],
      ['The chart keeps the candles that opened within the period’s length of the newest one, so it holds at most the '
        + 'length divided by the bucket', 'Runs each time a chart works out its buckets.']
    ]);
  });

  test('sends the reader to part 1, where a candle is defined', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.follow('candle');

    expect(await demosPage.findSays(/^A candle is one mark that carries four numbers for a bucket of time/)).toBeVisible();
    expect(appAddress.shown()).toBe(demosAt('charts', '?demos-builds=candles'));
  });

  test('links the checks on the fetched candles to part 2, which teaches them', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.follow('part 2');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
  });

  test('links maybe in the listing to part 2, where Maybe is taught', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await tradeHistoryPart.follow('maybe');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('open-a-socket'));
  });

  test('is the third of the five chart parts', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    expect(await tradeHistoryPart.place()).toHaveTextContent('Charts · part 3 of 5');
  });

  test('leads back to opening a socket', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await partFoot.follow('Previous: 2. Open a socket');

    expect(await demosPage.findTitle('Open a socket')).toBeVisible();
  });

  test('leads on to grouping trades into buckets', async () => {
    render(<TestApp at={pastPage} time={steppedTime.time}/>);

    await partFoot.follow('Next: 4. Group trades into buckets, and let the script set the numbers');

    expect(await demosPage.findTitle('Group trades into buckets, and let the script set the numbers')).toBeVisible();
  });
});

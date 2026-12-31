import {render} from '@testing-library/react';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {readerTime} from '@page/pageTime/__test_support';
import {appAddress} from '@__test_support/appAddress';
import {chartPageAt, demosPage, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {feedPauseMilliseconds} from '@pages/Demos/Charts/__test_support';
import {TradeSocketPart} from '@pages/Demos/Charts/tradeSocketPart';
import {Tabs} from '@pages/Demos/tab';
import {PrerenderedPart} from '@pages/Demos/__test_support/PrerenderedPart';
import {tradeSocketPart} from '../__test_support/tradeSocketPart';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';

const socketPage = chartPageAt('open-a-socket');
const closedConnectionPage = chartPageAt('open-a-socket', '?demos-connection=closed');

let steppedTime = readerTime.stepped();

beforeEach(() => {
  steppedTime = readerTime.stepped();
});

describe('the messages, as they arrive', () => {
  test('are not offered to the reader before the page’s script runs', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}>
      <PrerenderedPart tab={Tabs.charts}><TradeSocketPart/></PrerenderedPart>
    </TestApp>);

    expect(await tradeSocketPart.nextMessage()).toBeDisabled();
  });

  test('arrive four to begin with, every one kept as a trade', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.result()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });

  test('a good message is listed with “a trade”', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage(2);

    expect(await tradeSocketPart.newest()).toMatch(/a trade$/);
  });

  test('a message wrong on purpose is listed as dropped, with the check it failed', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.dropped()).toEqual([expect.stringMatching(/dropped: it is not JSON$/)]);
  });

  test('the result counts what was kept and what was dropped', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage(2);

    expect(await tradeSocketPart.result()).toHaveTextContent(/^6 messages so far: 5 kept as trades, 1 dropped\.$/);
  });

  test('the list shows only the newest six messages', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage(3);

    expect(await tradeSocketPart.messages()).toHaveLength(6);
  });
});

describe('the connection', () => {
  test('while open, lists a new message at the top every second and a half', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();

    await steppedTime.passes(feedPauseMilliseconds);

    expect(await tradeSocketPart.messages()).toHaveLength(5);
    expect(await tradeSocketPart.newest()).toMatch(/dropped: it is not JSON$/);
  });

  test('while open, a message the reader brings leaves the next one due when it was', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();
    await steppedTime.passes(feedPauseMilliseconds - 100);

    await tradeSocketPart.bringNextMessage();
    await steppedTime.passes(100);

    expect(await tradeSocketPart.result()).toHaveTextContent(/^6 messages so far/);
  });

  test('when closed, lists nothing more as time passes', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();

    await steppedTime.passes(feedPauseMilliseconds * 3);

    expect(await tradeSocketPart.messages()).toHaveLength(4);
  });

  test('when closed, the result says nothing more arrives by itself', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.result()).toHaveTextContent(new RegExp('^4 messages so far: 4 kept as trades, 0 dropped\\. ' +
      'The connection is closed, so nothing more arrives by itself\\.$'));
  });

  test('when closed, bringing the next message lists one more message', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.messages()).toHaveLength(5);
  });

  test('closing it stops the feed', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.choose('closed');
    await steppedTime.passes(feedPauseMilliseconds * 3);

    expect(await tradeSocketPart.messages()).toHaveLength(4);
  });

  test('opening it again starts the feed', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeSocketPart.choose('open');
    await steppedTime.passes(feedPauseMilliseconds);

    expect(await tradeSocketPart.messages()).toHaveLength(5);
  });

  test('closing it is kept in the address', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.choose('closed');

    expect(appAddress.shown()).toBe(closedConnectionPage);
  });

  test('a closed connection in the address is shown chosen', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.connection('closed')).toBeChecked();
  });
});

describe('what a screen reader hears', () => {
  test('nothing of how many messages we keep', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(announcements.include(await tradeSocketPart.keepCount())).toBe(false);
  });

  test('nothing of what the drawing stands in for', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(announcements.include(await tradeSocketPart.inThisDrawing())).toBe(false);
  });

  test('nothing while the feed ticks by itself', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();

    await steppedTime.passes(feedPauseMilliseconds);

    expect(await tradeSocketPart.messages()).toHaveLength(5);
    expect(await tradeSocketPart.announced()).toBeEmptyDOMElement();
  });

  test('the count, when the reader sends a message', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.announced()).toHaveTextContent(/^5 messages so far: 4 kept as trades, 1 dropped\.$/);
  });

  test('an announcement outside the exhibit, which holds one count after a message is sent', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.countsInExhibit()).toEqual(['5 messages so far']);
  });

  test('the count the reader sent, while later messages arrive by themselves', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.bringNextMessage();

    await steppedTime.passes(feedPauseMilliseconds * 2);

    expect(await tradeSocketPart.announced()).toHaveTextContent(/^5 messages so far: 4 kept as trades, 1 dropped\.$/);
  });

  test('nothing, when the page opens', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();

    expect(await tradeSocketPart.announced()).toBeEmptyDOMElement();
  });

  test('nothing, when the page opens with the connection closed', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);
    await tradeSocketPart.result();

    expect(await tradeSocketPart.announced()).toBeEmptyDOMElement();
  });

  test('nothing, when the reader arrives from drawing the chart', async () => {
    render(<TestApp at={demosAt('charts')} time={steppedTime.time}/>);

    await partFoot.follow('Next: 2. Open a socket');
    await tradeSocketPart.result();

    expect(await tradeSocketPart.announced()).toBeEmptyDOMElement();
  });

  test('the count and that nothing more arrives, when the reader closes the connection', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.choose('closed');

    expect(await tradeSocketPart.announced()).toHaveTextContent(new RegExp('^4 messages so far: 4 kept as trades, 0 dropped\\. ' +
      'The connection is closed, so nothing more arrives by itself\\.$'));
  });

  test('the newest count with the closed connection, never an older one', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.bringNextMessage();
    await steppedTime.passes(feedPauseMilliseconds);

    const heard = await tradeSocketPart.heardWhile(() => tradeSocketPart.choose('closed'));

    expect(heard.filter(said => said.includes('closed'))).toEqual([expect.stringMatching(/^6 messages so far: /)]);
  });

  test('the count, when the reader goes back to the open connection', async () => {
    render(<TestApp cameFrom={socketPage} at={closedConnectionPage}/>);
    await tradeSocketPart.result();

    await appAddress.back();

    expect(await tradeSocketPart.announced()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });

  test('the count, when the reader opens the connection', async () => {
    render(<TestApp at={closedConnectionPage} time={steppedTime.time}/>);

    await tradeSocketPart.choose('open');

    expect(await tradeSocketPart.announced()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });
});

describe('the line under the list', () => {
  test('traces the newest message through the checks', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.bringNextMessage();

    expect(await tradeSocketPart.trace()).toHaveTextContent(/^the newest message: did not parse as JSON → nothing$/);
  });
});

describe('the table that compares the two ways', () => {
  test('heads its columns with the way, what it gives us and what to expect from it', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.wayHeads()).toEqual(['The way', 'What it gives us', 'What to expect from it']);
  });

  test('tells what the Maybe way gives us and what to expect from it', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.wayTold('With Maybe')).toEqual([
      'With Maybe',
      'The checks read top to bottom as one chain. The first starts the Maybe, and each check after it reaches the ' +
      'value through mBind, which runs only while the Maybe holds one.',
      'New words to read: Maybe, attempt, map and mBind.'
    ]);
  });

  test('tells what the TypeScript-alone way gives us and what to expect from it', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.wayTold('With TypeScript alone')).toEqual([
      'With TypeScript alone',
      'Only the language: a union type whose cases each carry a type field that names the case. The compiler ' +
      'will not let us read the value until we have asked which case we hold.',
      'The chain reads from the inside out, because bind is a function we call and not a method on the value. We also ' +
      'keep which state the connection is in, opening, open or stopped, in a small store of its own, and read it ' +
      'when the connection opens or closes.'
    ]);
  });

  test('is named the two ways, compared', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.waysCompared()).toBeInTheDocument();
  });

  test('marks the Maybe way’s row while the checks are written with Maybe', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.wayRow('With Maybe')).toHaveAttribute('aria-current', 'true');
    expect(await tradeSocketPart.wayRow('With TypeScript alone')).not.toHaveAttribute('aria-current');
  });
});

describe('the listing of the socket’s script', () => {
  test('runs its steps in order, each with a line saying when it runs', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);
    await tradeSocketPart.place();

    expect(listings.steps(listings.headed(demosPage.part('The messages, as they arrive'), listingHeadings.script))).toEqual([
      ['Open', 'Runs once, when the page asks for the feed.'],
      ['Subscribe', 'Runs once, when the connection opens.'],
      ['Receive', 'Runs on every message.'],
      ['Check 1', 'Runs on every message.'],
      ['Check 2', 'Runs on every message that parsed.'],
      ['The decoder', 'Runs once, when the page’s script starts.'],
      ['Check 3', 'Runs on every message that is a match.'],
      ['Flip', 'Runs on every match whose numbers are real.'],
      ['Fail', 'Runs if the exchange hangs up or refuses.'],
      ['Stop', 'Runs when the reader leaves the demos.']
    ]);
  });
});

describe('the open a socket part', () => {
  test('is the second of the five chart parts', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.place()).toHaveTextContent('Charts · part 2 of 5');
  });

  test('leads back to drawing the chart', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await partFoot.follow('Previous: 1. Draw the chart');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('leads on to joining the past to the present', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await partFoot.follow('Next: 3. Join the past to the present');

    expect(await demosPage.findTitle('Join the past to the present')).toBeVisible();
  });

  test('sends the reader to the section that explains how a trade is held for the page', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.follow('how the trades are held and handed to the store');

    expect(appAddress.fragment()).toBe('#hold-the-trades-in-batches');
    expect(await tradeSocketPart.batching()).toBeVisible();
  });

  test('says under each piece of the code that holds the trades what it means, and when it runs', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.batchingSteps()).toEqual([
      ['The limit', 'Runs once, when the page’s script starts.'],
      ['Keep it', 'Runs on every trade that passes the checks.'],
      ['How long a trade waits', 'Runs once for each batch.'],
      ['How the last batch goes', 'Runs when 1,500 trades are held, and when the feed closes on its own.'],
      ['What is thrown away', 'Runs when the reader leaves the demos.'],
      ['The store changes only when it’s sent an action, a record of what happened',
        'Runs on every action.'],
      ['The action here is tradesArrived, with the batch', 'Runs each time a batch reaches the store.'],
      ['The last three cases are for the recent past',
        'Runs when the recent past arrives, is refused or is never asked for.']
    ]);
  });

  test('sends the reader to the Tables part that teaches the store', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.followInBatching('store');

    expect(await appAddress.movedOnFrom(socketPage)).toBe(demosAt('tables/the-live-table-and-the-store'));
  });

  test('sends the reader to the Tables part that teaches the action', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.followInBatching('action');

    expect(await appAddress.movedOnFrom(socketPage)).toBe(demosAt('tables/the-live-table-and-the-store'));
  });

  test('sends the reader to the Tables part that teaches the reducer', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.followInBatching('reducer');

    expect(await appAddress.movedOnFrom(socketPage)).toBe(demosAt('tables/the-live-table-and-the-store'));
  });

  test('sends the reader back to part 1, which first names a WebSocket', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    await tradeSocketPart.follow('part 1');

    expect(await demosPage.findTitle('Draw the chart')).toBeVisible();
    expect(appAddress.shown()).toBe(demosAt('charts'));
  });

  test('links the working code on the site to its files on GitHub', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.workingCode()).toEqual([
      ['components/market/coinbase.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/coinbase.ts'],
      ['components/market/exchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/exchange.ts'],
      ['components/market/frameBatch.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/frameBatch.ts'],
      ['components/market/liveTrades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/liveTrades.ts'],
      ['components/market/marketSlice.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/components/market/marketSlice.ts']
    ]);
  });
});

describe('the words around the two ways', () => {
  test('the paragraph names the choice and what the two ways share', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.saying('The choice “The three checks, written” below shows two ways to write in that ' +
      'style, both in TypeScript. One uses Maybe, a type that holds a value or holds nothing. The other uses a union ' +
      'type, a type whose value is one of a few named cases, and one function. Both use the same decoder, the same ' +
      'three checks and the same handling when the feed fails.')).toBeVisible();
  });

  test('the result says both ways keep and drop the same messages', async () => {
    render(<TestApp at={socketPage} time={steppedTime.time}/>);

    expect(await tradeSocketPart.saying('Both ways keep and drop the same messages.')).toBeVisible();
  });
});

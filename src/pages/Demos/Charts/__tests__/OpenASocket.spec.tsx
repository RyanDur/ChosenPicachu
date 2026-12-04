import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, pageFoot} from '@pages/Demos/__test_support';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {openASocket} from '@pages/Demos/Charts/__test_support';

const theSocketPage = chartPageAt('open-a-socket');
const whileClosed = chartPageAt('open-a-socket', '?demos-connection=closed');
const aSecondAndAHalf = 1500;

beforeEach(() => {
  vi.useFakeTimers({toFake: ['setInterval', 'clearInterval']});
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the messages, as they arrive', () => {
  test('arrive four to begin with, every one kept as a trade', async () => {
    render(<TestApp at={theSocketPage}/>);

    expect(await openASocket.result()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });

  test('a good message is listed with “a trade”', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(2);

    expect(await openASocket.newest()).toMatch(/a trade$/);
  });

  test('a message wrong on purpose is listed as dropped, with the check it failed', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage();

    expect(await openASocket.dropped()).toEqual([expect.stringMatching(/dropped: it is not JSON$/)]);
  });

  test('the result counts what was kept and what was dropped', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(2);

    expect(await openASocket.result()).toHaveTextContent(/^6 messages so far: 5 kept as trades, 1 dropped\.$/);
  });

  test('the list shows only the newest six messages', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(3);

    expect(await openASocket.messages()).toHaveLength(6);
  });
});

describe('the connection', () => {
  test('while open, lists a new message at the top every second and a half', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.result();

    await openASocket.wait(aSecondAndAHalf);

    expect(await openASocket.messages()).toHaveLength(5);
    expect(await openASocket.newest()).toMatch(/dropped: it is not JSON$/);
  });

  test('when closed, lists nothing more as time passes', async () => {
    render(<TestApp at={whileClosed}/>);
    await openASocket.result();

    await openASocket.wait(aSecondAndAHalf * 3);

    expect(await openASocket.messages()).toHaveLength(4);
  });

  test('when closed, the result says nothing more arrives by itself', async () => {
    render(<TestApp at={whileClosed}/>);

    expect(await openASocket.result()).toHaveTextContent(new RegExp('^4 messages so far: 4 kept as trades, 0 dropped\\. ' +
      'The connection is closed, so nothing more arrives by itself\\.$'));
  });

  test('when closed, bringing the next message lists one more message', async () => {
    render(<TestApp at={whileClosed}/>);

    await openASocket.bringTheNextMessage();

    expect(await openASocket.messages()).toHaveLength(5);
  });

  test('closing it stops the feed', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.choose('closed');
    await openASocket.wait(aSecondAndAHalf * 3);

    expect(await openASocket.messages()).toHaveLength(4);
  });

  test('opening it again starts the feed', async () => {
    render(<TestApp at={whileClosed}/>);

    await openASocket.choose('open');
    await openASocket.wait(aSecondAndAHalf);

    expect(await openASocket.messages()).toHaveLength(5);
  });

  test('closing it is kept in the address', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.choose('closed');

    expect(appAddress.shown()).toBe(whileClosed);
  });

  test('a closed connection in the address is shown chosen', async () => {
    render(<TestApp at={whileClosed}/>);

    expect(await openASocket.connection('closed')).toBeChecked();
  });
});

describe('what a screen reader hears', () => {
  test('nothing while the feed ticks by itself', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.result();

    await openASocket.wait(aSecondAndAHalf);

    expect(await openASocket.announced()).toBeEmptyDOMElement();
  });

  test('the count, when the reader sends a message', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage();

    expect(await openASocket.announced()).toHaveTextContent(/^5 messages so far: 4 kept as trades, 1 dropped\.$/);
  });

  test('an announcement outside the exhibit, which holds one count after a message is sent', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage();

    expect(await openASocket.countsInTheExhibit()).toEqual(['5 messages so far']);
  });

  test('the count the reader sent, while later messages arrive by themselves', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.bringTheNextMessage();

    await openASocket.wait(aSecondAndAHalf * 2);

    expect(await openASocket.announced()).toHaveTextContent(/^5 messages so far: 4 kept as trades, 1 dropped\.$/);
  });

  test('nothing, when the page opens', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.result();

    expect(await openASocket.announced()).toBeEmptyDOMElement();
  });

  test('nothing, when the page opens with the connection closed', async () => {
    render(<TestApp at={whileClosed}/>);
    await openASocket.result();

    expect(await openASocket.announced()).toBeEmptyDOMElement();
  });

  test('nothing, when the reader arrives from drawing the chart', async () => {
    render(<TestApp at={chartPageAt('draw-the-chart')}/>);

    await pageFoot.follow('Next: 2. Open a socket');
    await openASocket.result();

    expect(await openASocket.announced()).toBeEmptyDOMElement();
  });

  test('the count and that nothing more arrives, when the reader closes the connection', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.choose('closed');

    expect(await openASocket.announced()).toHaveTextContent(new RegExp('^4 messages so far: 4 kept as trades, 0 dropped\\. ' +
      'The connection is closed, so nothing more arrives by itself\\.$'));
  });

  test('the newest count with the closed connection, never an older one', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.bringTheNextMessage();
    await openASocket.wait(aSecondAndAHalf);

    const heard = await openASocket.heardWhile(() => openASocket.choose('closed'));

    expect(heard.filter(said => said.includes('closed'))).toEqual([expect.stringMatching(/^6 messages so far: /)]);
  });

  test('the count, when the reader goes back to the open connection', async () => {
    render(<TestApp cameFrom={theSocketPage} at={whileClosed}/>);
    await openASocket.result();

    await appAddress.back();

    expect(await openASocket.announced()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });

  test('the count, when the reader opens the connection', async () => {
    render(<TestApp at={whileClosed}/>);

    await openASocket.choose('open');

    expect(await openASocket.announced()).toHaveTextContent(/^4 messages so far: 4 kept as trades, 0 dropped\.$/);
  });
});

describe('the line under the list', () => {
  test('follows a good message through all three checks to a trade', async () => {
    render(<TestApp at={theSocketPage}/>);

    expect(await openASocket.trace()).toHaveTextContent(
      /^the newest message: parsed as JSON → has a match’s fields → its numbers are real → a trade$/);
  });

  test('stops a message that is not JSON at the first check', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage();

    expect(await openASocket.trace()).toHaveTextContent(/^the newest message: did not parse as JSON → nothing$/);
  });

  test('stops a message that is not a match at the second check', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(6);

    expect(await openASocket.trace()).toHaveTextContent(/^the newest message: parsed as JSON → is not a match → nothing$/);
  });

  test('stops a message with no price at the second check', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(11);

    expect(await openASocket.trace()).toHaveTextContent(/^the newest message: parsed as JSON → has no price → nothing$/);
  });

  test('stops a message whose price is not a number at the third check', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.bringTheNextMessage(16);

    expect(await openASocket.trace()).toHaveTextContent(
      /^the newest message: parsed as JSON → has a match’s fields → its price is not a number → nothing$/);
  });
});

describe('the listing of the socket’s script', () => {
  test('runs its steps in order, each with a line saying when it runs', async () => {
    render(<TestApp at={theSocketPage}/>);
    await openASocket.place();

    expect(listings.steps(listings.headed(demoPage.part('Open a socket'), 'Script · what it means, and when it runs'))).toEqual([
      ['Open', 'Runs once, when the page asks for the feed.'],
      ['Subscribe', 'Runs once, when the connection opens.'],
      ['Receive', 'Runs on every message.'],
      ['Check 1', 'Runs on every message.'],
      ['Check 2', 'Runs on every message that parsed.'],
      ['Check 3', 'Runs on every message that is a match.'],
      ['Fail', 'Runs if the exchange hangs up or refuses.'],
      ['Stop', 'Runs when the reader leaves the demos.']
    ]);
  });
});

describe('the open a socket part', () => {
  test('is the second of the seven chart parts', async () => {
    render(<TestApp at={theSocketPage}/>);

    expect(await openASocket.place()).toHaveTextContent('Charts · part 2 of 7');
  });

  test('leads back to drawing the chart', async () => {
    render(<TestApp at={theSocketPage}/>);

    await pageFoot.follow('Previous: 1. Draw the chart');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
  });

  test('leads on to the price line', async () => {
    render(<TestApp at={theSocketPage}/>);

    await pageFoot.follow('Next: 3. Price line');

    expect(await demoPage.findTitle('Price line tutorial')).toBeVisible();
  });

  test('sends the reader on to part 3, which explains how a trade is held for the page', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.follow('part 3');

    expect(await demoPage.findTitle('Price line tutorial')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('price'));
  });

  test('sends the reader back to part 1, which first names a WebSocket', async () => {
    render(<TestApp at={theSocketPage}/>);

    await openASocket.follow('part 1');

    expect(await demoPage.findTitle('Draw the chart')).toBeVisible();
    expect(appAddress.shown()).toBe(chartPageAt('draw-the-chart'));
  });

  test('links the working code on the site to its files on GitHub', async () => {
    render(<TestApp at={theSocketPage}/>);

    expect(listings.workingCode(await openASocket.workingCode())).toEqual([
      ['Market/coinbase.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Market/coinbase.ts'],
      ['Market/exchange.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Market/exchange.ts'],
      ['Market/live-trades.ts', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Market/live-trades.ts']
    ]);
  });
});

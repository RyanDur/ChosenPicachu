import type {Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragReadings} from './dragReadings';
import {middleOf} from './middleOf';
import {siteFrame} from './siteFrame';

const tradeFrame = (id: number, price: number, at: number): string => JSON.stringify({
  type: 'match',
  trade_id: id,
  price: `${price}`,
  size: '0.01',
  side: 'buy',
  time: new Date(at).toISOString()
});

const minutelyFrames = (prices: number[]): string[] =>
  prices.map((price, id) => tradeFrame(id, price, Date.now() - (prices.length - 1 - id) * 60_000));

type Trades = {readonly thenOneAt: (price: number) => Promise<void>};

const scriptedMarket = async (page: Page, prices: number[]): Promise<Trades> => {
  const {promise: sendsToPage, resolve: feedOpened} = Promise.withResolvers<(frame: string) => void>();
  await page.route(/\/products\/.*\/candles/, route =>
    route.fulfill({json: [], headers: {'access-control-allow-origin': '*'}}));
  await page.routeWebSocket(/ws-feed/, socket => {
    socket.onMessage(() => {
      minutelyFrames(prices).forEach(frame => socket.send(frame));
      feedOpened(frame => socket.send(frame));
    });
  });
  return {
    thenOneAt: async (price: number): Promise<void> => {
      const sends = await sendsToPage;
      sends(tradeFrame(prices.length, price, Date.now()));
    }
  };
};

export const chartsPage = (page: Page) => {
  const linkToThisDesk = page.getByRole('paragraph').filter({hasText: 'The link to this desk:'}).getByRole('link');
  const priceCard = page.getByRole('region', {name: 'Price line'});
  const timeMarks = priceCard.getByRole('time');
  const periodMenu = page.getByLabel('price period by');
  const seat = (region: string): Locator => page.getByRole('listitem').filter({has: page.getByRole('region', {name: region, exact: true})});
  const report = page.getByRole('status', {name: 'The desk report, which a screen reader announces:'});
  const carryByGrip = async (
    region: string
  ): Promise<{carryBelowPress: (heights: number) => Promise<void>}> => {
    const chart = seat(region);
    await chart.hover();
    const noGrip = `the ${region} chart has no grip`;
    const [box, grip] = await Promise.all([
      boxOf(chart, noGrip), boxOf(chart.getByRole('button', {name: 'move chart', exact: true}), noGrip)
    ]);
    const x = grip.x + grip.width / 2;
    const pressedAt = grip.y + grip.height / 2;
    await dragReadings.drop.listenFor(chart);
    await page.mouse.move(x, pressedAt);
    await page.mouse.down();
    await page.mouse.move(x, pressedAt + 10, {steps: 5});
    return {
      carryBelowPress: async (heights: number): Promise<void> => {
        const y = pressedAt + box.height * heights;
        await page.mouse.move(x, y);
        // Chromium can send a move onto another element as a dragenter alone, and the dragover only with the next move
        await page.mouse.move(x, y);
      }
    };
  };
  const drawingMiddle = async (region: string): Promise<{x: number; y: number}> => {
    await siteFrame(page).hydrated();
    const drawing = page.getByRole('region', {name: region, exact: true}).getByRole('figure');
    await dragReadings.centeredInView(drawing);
    return middleOf(await boxOf(drawing, `the ${region} drawing is not shown`));
  };
  const clickMiddleOfDrawing = async (region: string): Promise<void> => {
    const {x, y} = await drawingMiddle(region);
    await page.mouse.click(x, y);
  };
  const tapMiddleOfDrawing = async (region: string): Promise<void> => {
    const {x, y} = await drawingMiddle(region);
    await page.touchscreen.tap(x, y);
  };
  const dragByDrawingOntoNext = async (region: string): Promise<void> => {
    const pressed = await drawingMiddle(region);
    const {height} = await boxOf(seat(region), `the ${region} chart is not shown`);
    const y = pressed.y + height * 0.6;
    await page.mouse.move(pressed.x, pressed.y);
    await page.mouse.down();
    await page.mouse.move(pressed.x, pressed.y + 10, {steps: 5});
    await page.mouse.move(pressed.x, y);
    await page.mouse.move(pressed.x, y);
    await page.mouse.up();
  };
  const fingerOnGrip = async (region: string): Promise<{canceled: () => Promise<void>}> => {
    const devtools = await page.context().newCDPSession(page);
    const grip = seat(region).getByRole('button', {name: 'move chart', exact: true});
    await grip.scrollIntoViewIfNeeded();
    const box = await boxOf(grip, `the ${region} chart has no grip`);
    await devtools.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: box.x + box.width / 2, y: box.y + box.height / 2}]});
    return {canceled: async (): Promise<void> => {
      await devtools.send('Input.dispatchTouchEvent', {type: 'touchCancel', touchPoints: []});
    }};
  };
  return {
    firstTimeMark: timeMarks.first(),
    firstTimeMarked: async (): Promise<Date> => new Date(String(await timeMarks.first().getAttribute('datetime'))),
    scriptedMarket: (prices: number[]): Promise<Trades> => scriptedMarket(page, prices),
    seat,
    lastSeatRegion: (region: string): Locator => page.getByRole('list', {name: 'charts', exact: true}).getByRole('listitem')
      .filter({has: page.getByRole('link', {name: /^Draw the .+ in part 1$/})}).last()
      .getByRole('region', {name: region, exact: true}),
    clickMiddleOfDrawing,
    tapMiddleOfDrawing,
    closingPricesDrawing: page.getByRole('figure', {name: /^The drawing · /}),
    region: (name: string): Locator => page.getByRole('region', {name}),
    doorway: (chart: string): Locator => page.getByRole('link', {name: `Draw the ${chart.toLowerCase()} in part 1`, exact: true}),
    partLink: (name: string): Locator =>
      page.getByRole('navigation', {name: 'Parts', exact: true}).getByRole('link', {name, exact: true}),
    removes: async (region: string): Promise<void> => {
      await seat(region).hover();
      await seat(region).getByRole('button', {name: 'remove chart', exact: true}).click();
    },
    carryByGrip,
    dragByDrawingOntoNext,
    wordsDropped: (): Promise<unknown> => dragReadings.drop.words(report),
    fingerOnGrip,
    priceShown: (price: string): Locator => priceCard.getByText(price),
    priceCardScope: async (): Promise<string> =>
      `section[aria-labelledby="${await priceCard.getAttribute('aria-labelledby')}"]`,
    priceDelta: priceCard.getByText(/^[+-]\$/),
    periodToggle: page.getByRole('button', {name: 'price period'}),
    periodMenu,
    period: (name: string): Locator => periodMenu.getByRole('button', {name}),
    adder: page.getByRole('button', {name: 'Add a chart', exact: true}),
    chartToAdd: (name: string): Locator => page.getByLabel('charts to add').getByRole('button', {name, exact: true}),
    feed: page.getByRole('status', {name: 'feed'}),
    report,
    verdict: page.getByText(/^\d+ charts? on the desk: /),
    leftOut: page.getByRole('paragraph').filter({hasText: /^What the page left out:/}),
    backLine: page.getByRole('paragraph').filter({hasText: /^Back: /}),
    linkToThisDesk,
    stillSliding: (): Promise<number> => dragReadings.stillSliding(page.getByRole('listitem')),
    copyLink: page.getByRole('button', {name: 'copy the link to this desk', exact: true}),
    copyOutcome: (words: string): Locator => page.getByRole('status').filter({hasText: words}),
    periodShown: (chart: string, period: string): Locator => page.getByRole('button', {name: new RegExp(`^${chart} period ${period}\\b`)}),
    messyDesk: page.getByRole('link', {name: 'try pie,bogus,pie,candles:day', exact: true})
  };
};

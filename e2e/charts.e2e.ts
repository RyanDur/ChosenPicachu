import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  boxOf, chartsPage, focusRing, hydration, paintWait, documentScroll, siteBars, siteFrame, wheel
} from './__test_support';

test.describe('in Kathmandu', () => {
  test.use({timezoneId: 'Asia/Kathmandu'});

  test('the price line marks the time a clock there shows', async ({page}) => {
    const charts = chartsPage(page);
    await charts.scriptedMarket(Array.from({length: 30}, (_, minute) => 50000 + minute));

    await page.goto('demos/charts/the-workspace/?demos-charts=price');

    await expect(charts.firstTimeMark).toBeVisible();
    const clockThere = new Intl.DateTimeFormat('en-GB', {timeStyle: 'short', timeZone: 'Asia/Kathmandu'});
    await expect(charts.firstTimeMark).toHaveText(clockThere.format(await charts.firstTimeMarked()));
  });
});

test('a link saved with an old name keeps the reader’s place on the page while the address takes the new name', {tag: '@serverRendered'}, async ({page}) => {
  const {charts, release} = await opensWithoutItsScript(page, 'demos/charts/the-workspace/?charts=price');
  await charts.doorway('Price line').focus();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => documentScroll.y(page)).toBeGreaterThan(0);
  const scrolledTo = await documentScroll.y(page);

  await release();

  await expect(page).toHaveURL(/\/demos\/charts\/the-workspace\/\?demos-charts=price$/);
  await expect(charts.doorway('Price line')).toBeFocused();
  await siteFrame(page).hydrated();
  await paintWait.twoFrames(page);
  expect(await documentScroll.y(page)).toBeGreaterThanOrEqual(scrolledTo);
});

test('removing the first chart leaves the reader where they were on the page, on the next chart\'s link', async ({page}) => {
  const charts = chartsPage(page);
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
  await siteFrame(page).hydrated();
  await charts.doorway('Price line').focus();
  const before = await documentScroll.atRest(page);

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Candles')).toBeFocused();
  expect(await documentScroll.atRest(page)).toBe(before);
});

test('a reader who removes a chart with the mouse sees no focus ring on the next one', {tag: '@webkit'}, async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
  await siteFrame(page).hydrated();

  await charts.removes('Price line');

  await expect(charts.doorway('Candles')).toBeFocused();
  await paintWait.twoFrames(page);
  expect(await focusRing.shownOn(charts.doorway('Candles'))).toBe(false);
});

test('a reader who removes one chart with the mouse and the next with Delete sees the focus on the one after', {tag: '@firefox'}, async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
  await siteFrame(page).hydrated();
  await charts.removes('Price line');
  await expect(charts.doorway('Candles')).toBeFocused();

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Pie')).toBeFocused();
  await expect.poll(() => focusRing.shownOn(charts.doorway('Pie'))).toBe(true);
});

test('two quick presses of Delete remove two charts, and neither comes back', async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pressure,pie');
  await siteFrame(page).hydrated();
  await charts.doorway('Price line').focus();

  await Promise.all([page.keyboard.press('Delete'), page.keyboard.press('Delete')]);

  await expect(charts.doorway('Pressure')).toBeFocused();
  await expect(page).toHaveURL(/\?demos-charts=pressure,pie$/);
});

test('a reader who picks a chart from the + menu by keyboard is back on the + button', async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/');
  await siteFrame(page).hydrated();
  await charts.adder.press('Enter');

  await charts.chartToAdd('Pie').press('Enter');

  await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');
  await expect(charts.chartToAdd('Candles')).toBeHidden();
  await expect(charts.adder).toBeFocused();
});

const fourChartsInShortWindow = async (page: Page): Promise<void> => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pressure,pie');
  await siteFrame(page).hydrated();
};

test('deleting a chart the reader has scrolled out of view brings the next one into view', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInShortWindow(page);
  await charts.doorway('Price line').focus();
  await wheel.away(page, {
    points: () => page.mouse.move(640, 700),
    stillToScroll: async () => {
      const [{y, height}, bars] = await Promise.all([boxOf(charts.doorway('Price line')), siteBars(page).edgeAbove()]);
      return y + height + 100 - bars.at;
    }
  });

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Candles')).toBeFocused();
  await documentScroll.atRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('a chart moved down by an arrow key is still in view, with the focus on its link', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInShortWindow(page);
  await charts.doorway('Candles').focus();

  await page.keyboard.press('ArrowDown');

  await expect(charts.report).toHaveText('Candles moved to 3 of 4');
  await expect(charts.doorway('Candles')).toBeFocused();
  await documentScroll.atRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('a chart moved up by an arrow key is still in view, with the focus on its link', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInShortWindow(page);
  await charts.doorway('Candles').focus();

  await page.keyboard.press('ArrowUp');

  await expect(charts.report).toHaveText('Candles moved to 1 of 4');
  await expect(charts.doorway('Candles')).toBeFocused();
  await documentScroll.atRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('deleting a chart just moved by an arrow key leaves the next chart in view', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInShortWindow(page);
  await charts.doorway('Candles').focus();
  await page.keyboard.press('ArrowDown');
  await expect(charts.report).toHaveText('Candles moved to 3 of 4');

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Pie')).toBeFocused();
  await documentScroll.atRest(page);
  expect(await siteBars(page).cover(charts.doorway('Pie'))).toBe(false);
});

test.describe('on a desk with every chart', () => {
  const everyChart = 'price,candles,pressure,pie';
  const fullDeskPage = `demos/charts/the-workspace/?demos-charts=${everyChart}`;
  const firstPartAddress = (kind: string): RegExp =>
    new RegExp(`/demos/charts/\\?demos-charts=${everyChart}&demos-builds=${kind}$`);

  test('a press in the middle of the price line drawing opens the first part, building that chart', async ({page}) => {
    await page.goto(fullDeskPage);

    await chartsPage(page).clickMiddleOfDrawing('Price line');

    await expect(page).toHaveURL(firstPartAddress('price'));
  });

  test('a press in the middle of the candles drawing opens the first part, building that chart', async ({page}) => {
    await page.goto(fullDeskPage);

    await chartsPage(page).clickMiddleOfDrawing('Candles');

    await expect(page).toHaveURL(firstPartAddress('candles'));
  });

  test('a press in the middle of the pressure drawing opens the first part, building that chart', async ({page}) => {
    await page.goto(fullDeskPage);

    await chartsPage(page).clickMiddleOfDrawing('Pressure');

    await expect(page).toHaveURL(firstPartAddress('pressure'));
  });

  test('a press in the middle of the pie drawing opens the first part, building that chart', {tag: ['@iPhone', '@desktop']}, async ({page, hasTouch}) => {
    const charts = chartsPage(page);
    await page.goto(fullDeskPage);

    await (hasTouch ? charts.tapMiddleOfDrawing('Pie') : charts.clickMiddleOfDrawing('Pie'));

    await expect(page).toHaveURL(firstPartAddress('pie'));
  });
});

const priceLineCarriedPastPie = async (page: Page) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
  await siteFrame(page).hydrated();
  const charts = chartsPage(page);
  const carried = await charts.carryByGrip('Price line');
  await carried.carryBelowPress(0.6);
  await expect(charts.lastSeatRegion('Price line')).toBeVisible();
  await expect.poll(charts.stillSliding).toBe(0);
  return {charts, carried};
};

test.describe('a mouse carrying a chart past its neighbor', {tag: '@desktop'}, () => {
  test('the chart keeps its neighbor\'s seat when it comes a quarter of its height back, and takes its own again at half', async ({page}) => {
    const {charts, carried} = await priceLineCarriedPastPie(page);

    await carried.carryBelowPress(0.6 - 1 / 4);
    await expect.poll(charts.stillSliding).toBe(0);
    await expect(charts.lastSeatRegion('Price line')).toBeVisible();

    await carried.carryBelowPress(0.6 - 1 / 2);
    await expect(charts.lastSeatRegion('Pie')).toBeVisible();
  });

  test('a carried chart takes its neighbor\'s seat at once, and the address takes the new order and the drop its name once it is let go', async ({page}) => {
    const {charts, carried} = await priceLineCarriedPastPie(page);
    await expect(charts.verdict).toHaveText('2 charts on the desk: Price line, Pie.');

    await carried.carryBelowPress(0.7);
    await page.mouse.up();

    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');
    await expect.poll(charts.wordsDropped).toBe('Price line');
  });

  test('a chart dragged by its drawing, off its grip, keeps its seat, and an arrow key still moves another chart', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
    const charts = chartsPage(page);

    await charts.dragByDrawingOntoNext('Price line');
    await charts.doorway('Pie').press('ArrowUp');

    await expect(charts.verdict).toHaveText('3 charts on the desk: Price line, Pie, Candles.');
  });

  test('a screen reader is told the seat each chart takes, the second one carried as well as the first', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);

    await (await charts.carryByGrip('Price line')).carryBelowPress(0.6);
    await expect(charts.report).toHaveText('Price line moved to 2 of 2');
    await page.mouse.up();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await (await charts.carryByGrip('Pie')).carryBelowPress(0.6);
    await expect(charts.report).toHaveText('Pie moved to 2 of 2');
  });

  test('a chart dropped in its neighbor\'s seat goes back to its own by an arrow key', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);
    await (await charts.carryByGrip('Price line')).carryBelowPress(0.6);
    await page.mouse.up();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await charts.doorway('Price line').press('ArrowUp');

    await expect(charts.verdict).toHaveText('2 charts on the desk: Price line, Pie.');
    await expect(charts.lastSeatRegion('Pie')).toBeVisible();
  });
});

// only Chromium's DevTools protocol cancels a finger
test('a finger pressed on a chart\'s grip and taken over by the browser leaves the chart at rest', {tag: '@iPhone'}, async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles');
  const charts = chartsPage(page);

  const finger = await charts.fingerOnGrip('Price line');
  await expect(charts.seat('Price line')).toHaveAttribute('draggable', 'true');

  await finger.canceled();
  await expect(charts.seat('Price line')).not.toHaveAttribute('draggable', 'true');
});

const opensWithoutItsScript = async (page: Page, address: string) => {
  const script = hydration(page);
  await script.holdBack(address);
  await page.goto(address);
  return {charts: chartsPage(page), release: script.release};
};

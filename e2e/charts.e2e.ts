import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {boxOf, chartsPage, focusRing, hydration, scrolling, siteBars, siteFrame, wheel} from './__test_support';

test('the price period menu stays hidden until the reader asks for it', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/');

  await expect(charts.periodToggle).toBeVisible();
  await expect(charts.period('week')).toBeHidden();

  await charts.periodToggle.click();
  await expect(charts.period('week')).toBeVisible();
});

test('the feed says it is connecting, then that it is live', async ({page}) => {
  const feed = await chartsPage(page).feedStillConnecting([50000, 50100]);
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/');
  await expect(charts.feed).toHaveText('connecting to the live feed…');

  feed.opens();

  await expect(charts.feed).toHaveText('live');
});

test('a link saved with an old name keeps the reader’s place on the page while the address takes the new name', {tag: '@serverRendered'}, async ({page}) => {
  const {charts, release} = await theWorkspaceWithItsScriptHeldBack(page, 'demos/charts/the-workspace/?charts=price');
  await charts.doorway('Price line').focus();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
  const scrolledTo = await scrolling.documentY(page);

  await release();

  await expect(page).toHaveURL(/\/demos\/charts\/the-workspace\/\?demos-charts=price$/);
  await expect(charts.doorway('Price line')).toBeFocused();
  await siteFrame(page).hydrated();
  await scrolling.twoFramesLater(page);
  expect(await scrolling.documentY(page)).toBeGreaterThanOrEqual(scrolledTo);
});

test('removing the first chart leaves the reader where they were on the page, on the next chart\'s link', async ({page}) => {
  const charts = chartsPage(page);
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
  await siteFrame(page).hydrated();
  await charts.doorway('Price line').focus();
  const before = await scrolling.documentAtRest(page);

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Candles')).toBeFocused();
  expect(await scrolling.documentAtRest(page)).toBe(before);
});

test('a reader who removes a chart with the mouse sees no focus ring on the next one', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const charts = chartsPage(page);
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pie');
  await siteFrame(page).hydrated();

  await charts.removes('Price line');

  await expect(charts.doorway('Candles')).toBeFocused();
  await scrolling.twoFramesLater(page);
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

const fourChartsInAShortWindow = async (page: Page): Promise<void> => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles,pressure,pie');
  await siteFrame(page).hydrated();
};

test('deleting a chart the reader has scrolled out of view brings the next one into view', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInAShortWindow(page);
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
  await scrolling.documentAtRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('a chart moved down by an arrow key is still in view, with the focus on its link', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInAShortWindow(page);
  await charts.doorway('Candles').focus();

  await page.keyboard.press('ArrowDown');

  await expect(charts.report).toHaveText('Candles moved to 3 of 4');
  await expect(charts.doorway('Candles')).toBeFocused();
  await scrolling.documentAtRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('a chart moved up by an arrow key is still in view, with the focus on its link', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInAShortWindow(page);
  await charts.doorway('Candles').focus();

  await page.keyboard.press('ArrowUp');

  await expect(charts.report).toHaveText('Candles moved to 1 of 4');
  await expect(charts.doorway('Candles')).toBeFocused();
  await scrolling.documentAtRest(page);
  expect(await siteBars(page).cover(charts.doorway('Candles'))).toBe(false);
});

test('deleting a chart just moved by an arrow key leaves the next chart in view', async ({page}) => {
  const charts = chartsPage(page);
  await fourChartsInAShortWindow(page);
  await charts.doorway('Candles').focus();
  await page.keyboard.press('ArrowDown');
  await expect(charts.report).toHaveText('Candles moved to 3 of 4');

  await page.keyboard.press('Delete');

  await expect(charts.doorway('Pie')).toBeFocused();
  await scrolling.documentAtRest(page);
  expect(await siteBars(page).cover(charts.doorway('Pie'))).toBe(false);
});

const aPressOpensTheFirstPartBuildingIt = async (
  page: Page, byTouch: boolean, kind: string, region: string
): Promise<void> => {
  await page.goto(`demos/charts/the-workspace/?demos-charts=${kind}`);
  await siteFrame(page).hydrated();
  const drawing = chartsPage(page).drawingIn(region);
  await drawing.scrollIntoViewIfNeeded();
  const box = await boxOf(drawing, `the ${kind} drawing is not shown`);

  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await (byTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));

  await expect(page).toHaveURL(new RegExp(`/demos/charts/\\?demos-charts=${kind}&demos-builds=${kind}$`));
};

test.describe('a press in the middle of a drawing', () => {
  test('a press in the middle of the price drawing opens the first part, building it', {tag: '@desktop'}, ({page, hasTouch}) => aPressOpensTheFirstPartBuildingIt(page, hasTouch, 'price', 'Price line'));

  test('a press in the middle of the candles drawing opens the first part, building it', {tag: '@iPhone'}, ({page, hasTouch}) => aPressOpensTheFirstPartBuildingIt(page, hasTouch, 'candles', 'Candles'));

  test('a press in the middle of the pressure drawing opens the first part, building it', {tag: '@iPhone'}, ({page, hasTouch}) => aPressOpensTheFirstPartBuildingIt(page, hasTouch, 'pressure', 'Pressure'));

  test('a press in the middle of the pie drawing opens the first part, building it', {tag: '@iPhone'}, ({page, hasTouch}) => aPressOpensTheFirstPartBuildingIt(page, hasTouch, 'pie', 'Pie'));
});

test.describe('a mouse carrying a chart past its neighbor', {tag: '@desktop'}, () => {
  test('the chart keeps its neighbor\'s seat when it comes a quarter of its height back, and takes its own again at half', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);
    const carried = await charts.carryByTheGrip('Price line');

    await carried.toHeightsBelowThePress(0.6);
    await expect(charts.inTheLastSeat('Price line')).toBeVisible();
    await expect.poll(charts.stillSliding).toBe(0);

    await carried.toHeightsBelowThePress(0.6 - 1 / 4);
    await expect.poll(charts.stillSliding).toBe(0);
    await expect(charts.inTheLastSeat('Price line')).toBeVisible();

    await carried.toHeightsBelowThePress(0.6 - 1 / 2);
    await expect(charts.inTheLastSeat('Pie')).toBeVisible();
  });

  test('the carried chart takes its neighbor\'s seat in the list at once, and the address only once it is dropped', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);
    const carried = await charts.carryByTheGrip('Price line');

    await carried.toHeightsBelowThePress(0.6);
    await expect(charts.inTheLastSeat('Price line')).toBeVisible();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Price line, Pie.');
    await page.mouse.up();

    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');
  });

  test('a screen reader is told the seat each chart takes, the second one carried as well as the first', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);

    await (await charts.carryByTheGrip('Price line')).toHeightsBelowThePress(0.6);
    await expect(charts.report).toHaveText('Price line moved to 2 of 2');
    await page.mouse.up();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await (await charts.carryByTheGrip('Pie')).toHeightsBelowThePress(0.6);
    await expect(charts.report).toHaveText('Pie moved to 2 of 2');
  });

  test('a chart dropped in its neighbor\'s seat goes back to its own by an arrow key', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const charts = chartsPage(page);
    await (await charts.carryByTheGrip('Price line')).toHeightsBelowThePress(0.6);
    await page.mouse.up();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await charts.doorway('Price line').press('ArrowUp');

    await expect(charts.verdict).toHaveText('2 charts on the desk: Price line, Pie.');
    await expect(charts.inTheLastSeat('Pie')).toBeVisible();
  });
});

// only Chromium's DevTools protocol cancels a finger
test('a finger pressed on a chart\'s grip and taken over by the browser leaves the chart at rest', {tag: '@iPhone'}, async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=price,candles');
  const charts = chartsPage(page);

  const finger = await charts.fingerOnTheGrip('Price line');
  await expect(charts.seat('Price line')).toHaveAttribute('draggable', 'true');

  await finger.canceled();
  await expect(charts.seat('Price line')).not.toHaveAttribute('draggable', 'true');
});

const theWorkspaceWithItsScriptHeldBack = async (page: Page, address = 'demos/charts/the-workspace/') => {
  const script = hydration(page);
  await script.holdBack(address);
  await page.goto(address);
  return {charts: chartsPage(page), release: script.release};
};

test('given the workspace before its script runs, Add a chart is disabled; once the script runs, a chart chosen from it is added', async ({page}) => {
  const {charts, release} = await theWorkspaceWithItsScriptHeldBack(page);

  await expect(charts.adder).toBeDisabled();
  await release();
  await expect(charts.adder).toBeEnabled();

  await charts.adder.click();
  await charts.chartToAdd('Candles').click();

  await expect(charts.seat('Candles')).toBeVisible();
  await expect(charts.report).toHaveText('Candles added');
});

test('given the workspace before its script runs, the period toggle is disabled; once the script runs, a period chosen from it is taken', async ({page}) => {
  const {charts, release} = await theWorkspaceWithItsScriptHeldBack(page);

  await expect(charts.periodToggle).toBeDisabled();
  await release();
  await expect(charts.periodToggle).toBeEnabled();

  await charts.periodToggle.click();
  await charts.period('week').click();

  await expect(charts.periodToggle).toContainText('week');
});

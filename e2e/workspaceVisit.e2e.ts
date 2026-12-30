import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chartsPage, clipboard, hydration, pillSwitch, siteFrame} from './__test_support';

test('a reader builds a desk of charts, copies its link, and whoever opens the link finds the same desk', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const charts = chartsPage(page);
  await clipboard.takesWhatThePageCopies(context);
  await page.goto('demos/charts/the-workspace/');
  await siteFrame(page).hydrated();
  await expect(charts.verdict).toHaveText('1 chart on the desk: Price line.');

  await test.step('adds two charts from the + menu, each to the front of the desk', async () => {
    await expect(charts.chartToAdd('Pie')).toBeHidden();
    await charts.adder.click();
    await charts.chartToAdd('Pie').click();
    await expect(charts.verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await charts.adder.click();
    await charts.chartToAdd('Candles').click();

    await expect(charts.verdict).toHaveText('3 charts on the desk: Candles, Pie, Price line.');
  });

  await test.step('chooses the week for the price line', async () => {
    await expect(charts.period('week')).toBeHidden();
    await charts.periodToggle.click();
    await charts.period('week').click();

    await expect(charts.periodShown('price', 'week')).toBeVisible();
    await expect(charts.period('week')).toBeHidden();
  });

  await test.step('opens how the candles are drawn, and comes back to the desk', async () => {
    await charts.doorway('Candles').click();
    await expect(page).toHaveURL(/demos\/charts\/\?demos-charts=candles,pie,price:week&demos-builds=candles$/);
    expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe('candles');

    await page.goBack();

    await expect(charts.verdict).toHaveText('3 charts on the desk: Candles, Pie, Price line.');
  });

  await test.step('removes one of the charts', async () => {
    await charts.removes('Pie');

    await expect(charts.verdict).toHaveText('2 charts on the desk: Candles, Price line.');
  });

  await test.step('copies the link, which opens the same desk on the same period', async () => {
    await charts.copyLink.click();
    await expect(charts.copyOutcome('link copied')).toBeVisible();
    const opened = await context.newPage();
    await opened.goto(await clipboard.pasted(context));
    await siteFrame(opened).hydrated();

    await expect(chartsPage(opened).verdict).toHaveText('2 charts on the desk: Candles, Price line.');
    await expect(chartsPage(opened).periodShown('price', 'week')).toBeVisible();
  });
});

test('a reader tries the messy desk, reads what was left out, and goes back to their own desk', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).messyDesk.click();

  await expect(page).toHaveURL(/the-workspace\/\?demos-charts=pie,bogus,pie,candles:day$/);
  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Pie, Candles.');
  await expect(chartsPage(page).leftOut).toHaveText(/^What the page left out: “bogus” isn’t a chart\. /);
  await expect(chartsPage(page).periodShown('candle', 'day')).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/the-workspace\/\?demos-charts=candles,price$/);
  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Candles, Price line.');
});

test('a reader adds a chart, and the Back line counts the address the desk left', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=candles,price');
  await siteFrame(page).hydrated();
  await expect(chartsPage(page).backLine)
    .toHaveText('Back: no earlier desk yet. Change the desk, then press Back.');

  await chartsPage(page).adder.click();
  await chartsPage(page).chartToAdd('Pie').click();

  await expect(chartsPage(page).backLine).toHaveText('Back: 1 earlier desk to go back to. An add, a removal, a move '
    + 'with the arrow keys and a chosen period each leave one. A drag leaves none.');
});

test.describe('a mouse dragging a chart on the desk', {tag: '@desktop'}, () => {
  test('leaves no earlier address, so Back returns to the address before the drag', async ({page}) => {
    await page.goto('demos/charts/the-workspace/?demos-charts=candles');
    await siteFrame(page).hydrated();
    await page.goto('demos/charts/the-workspace/?demos-charts=price,pie');
    await siteFrame(page).hydrated();
    const carried = await chartsPage(page).carryByTheGrip('Price line');
    await carried.toHeightsBelowThePress(0.6);
    await expect(chartsPage(page).inTheLastSeat('Price line')).toBeVisible();
    await page.mouse.up();
    await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Pie, Price line.');

    await page.goBack();

    await expect(page).toHaveURL(/the-workspace\/\?demos-charts=candles$/);
  });
});

test('before its script runs, the workspace says its feed is connecting and which changes leave an earlier desk', {tag: '@serverRendered'}, async ({page}) => {
  const desk = 'demos/charts/the-workspace/';
  await hydration(page).holdBack(desk);

  await page.goto(desk);

  await expect(chartsPage(page).feed).toHaveText('connecting to the live feed…');
  await expect(chartsPage(page).backLine).toHaveText('Back: an add, a removal, a move with the arrow keys and a chosen '
    + 'period each leave an earlier desk to go back to. A drag leaves none.');
});

test('a reader opens a desk saved with the old name for its charts, and its link shows the new name once the page is ready', {tag: '@serverRendered'}, async ({page}) => {
  const saved = 'demos/charts/the-workspace/?charts=candles,price';
  const script = hydration(page);
  await script.holdBack(saved);
  await page.goto(saved);
  await expect(chartsPage(page).linkToThisDesk).not.toContainText('?charts=');

  await script.release();

  await expect(page).toHaveURL(/the-workspace\/\?demos-charts=candles,price$/);
  await expect(chartsPage(page).linkToThisDesk).toHaveText(page.url());
});

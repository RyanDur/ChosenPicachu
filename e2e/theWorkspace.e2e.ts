import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chartsPage, hydration, siteFrame} from './__test_support';

test('a reader types a desk into the address bar and the workspace opens on it', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=pressure,pie');
  await siteFrame(page).hydrated();

  await expect(chartsPage(page).verdict).toHaveText('2 charts on the desk: Pressure, Pie.');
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

test('a reader adds a chart, presses Back, and finds the desk as it was', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=candles,price');
  await siteFrame(page).hydrated();
  await chartsPage(page).adder.click();
  await chartsPage(page).chartToAdd('Pie').click();
  await expect(chartsPage(page).verdict).toHaveText('3 charts on the desk: Pie, Candles, Price line.');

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

test('a reader reads the link to their desk, and it is the address they are on', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=pie,candles');
  await siteFrame(page).hydrated();

  await expect(chartsPage(page).linkToThisDesk).toHaveText(page.url());
});

test('before its script runs, the workspace says its feed is connecting and which changes leave an earlier desk', async ({page}) => {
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

test('a reader copies the link to their desk, and whoever opens it finds the same desk', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  let copied = '';
  await page.exposeFunction('copiedTo', (text: string) => {
    copied = text;
  });
  await page.addInitScript(() => Object.defineProperty(navigator.clipboard, 'writeText', {
    value: (text: string) => Reflect.apply(Reflect.get(globalThis, 'copiedTo'), globalThis, [text])
  }));
  await page.goto('demos/charts/the-workspace/?demos-charts=pie,candles');
  await siteFrame(page).hydrated();

  await chartsPage(page).copyLink.click();
  await expect(chartsPage(page).copyOutcome('link copied')).toBeVisible();
  const opened = await context.newPage();
  await opened.goto(copied);
  await siteFrame(opened).hydrated();

  await expect(chartsPage(opened).verdict).toHaveText('2 charts on the desk: Pie, Candles.');
});

test('a reader whose browser refuses the copy is told so', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator.clipboard, 'writeText', {
    value: () => Promise.reject(new DOMException('the reader said no', 'NotAllowedError'))
  }));
  await page.goto('demos/charts/the-workspace/?demos-charts=pie,candles');
  await siteFrame(page).hydrated();

  await chartsPage(page).copyLink.click();

  await expect(chartsPage(page).copyOutcome('the browser refused the copy')).toBeVisible();
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('reads the link to this desk as the page first draws', async ({page}) => {
    await page.goto('demos/charts/the-workspace/');

    await expect(chartsPage(page).linkToThisDesk).toHaveText(/\/demos\/charts\/the-workspace\/$/);
  });
});

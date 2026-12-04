import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chartsPage, partFoot, siteFrame} from './__test_support';

test('a desk reader follows Pressure from the panel beside the Candles page to the Pressure page', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/charts/candles/');
  await siteFrame(page).hydrated();

  await chartsPage(page).partLink('Pressure').click();

  await expect(page).toHaveURL(/demos\/charts\/pressure\/$/);
  await expect(page.getByRole('region', {name: 'Pressure tutorial'})).toBeVisible();
});

test('a desk reader goes from the Candles page to the Tables tab by its tab', {tag: '@desktop'}, async ({page}) => {
  await page.goto('demos/charts/candles/');
  await siteFrame(page).hydrated();

  await page.getByRole('navigation', {name: 'demos'}).getByRole('link', {name: 'Tables', exact: true}).click();

  await expect(page).toHaveURL(/demos\/tables\/$/);
  await expect(page.getByRole('heading', {name: 'Demos Tables', level: 1})).toBeVisible();
});

test('a reader on the first chart part’s page follows its foot back to the drag sort tab', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Previous tab: Drag sort').click();

  await expect(page).toHaveURL(/demos\/drag-and-drop\/$/);
});

test('a reader at the end of the pie part follows its foot on to the workspace, the seventh of seven parts, and finds the desk', async ({page}) => {
  await page.goto('demos/charts/pie/');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 7. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/$/);
  await expect(page.getByRole('region', {name: 'The workspace'})).toContainText('Charts · part 7 of 7');
  await expect(partFoot(page).link('Previous: 6. Pie')).toBeVisible();
  await expect(page.getByRole('region', {name: 'A desk of charts, kept in the address'})).toBeVisible();
});

test('a reader opens the candles doorway on the workspace and comes back by the feet to the desk they left', async ({page}) => {
  await page.goto('demos/charts/the-workspace/?demos-charts=candles,price');
  await siteFrame(page).hydrated();

  await chartsPage(page).doorway('Candles').click();
  await expect(page).toHaveURL(/demos\/charts\/candles\/\?demos-charts=candles,price$/);
  await partFoot(page).link('Next: 5. Pressure').click();
  await partFoot(page).link('Next: 6. Pie').click();
  await partFoot(page).link('Next: 7. The workspace').click();

  await expect(page).toHaveURL(/demos\/charts\/the-workspace\/\?demos-charts=candles,price$/);
  await expect(chartsPage(page).doorway('Candles')).toBeAttached();
  await expect(chartsPage(page).doorway('Price line')).toBeAttached();
  await expect(chartsPage(page).doorway('Pressure')).not.toBeAttached();
});

test('a reader with the socket closed sends the next message and finds one more message listed', async ({page}) => {
  await page.goto('demos/charts/open-a-socket/?demos-connection=closed');
  await siteFrame(page).hydrated();
  const messages = page.getByRole('list', {name: /^A made-up feed/}).getByRole('listitem');
  await expect(messages).toHaveCount(4);

  await page.getByRole('button', {name: 'send the next message'}).click();

  await expect(messages).toHaveCount(5);
});

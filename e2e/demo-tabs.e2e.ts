import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, chartsPage, siteFrame} from './__test_support';

test('the accordion labels survive a visit to the streaming charts', async ({page}) => {
  await chartsPage(page).scriptedMarket([50000, 50001]);
  await page.goto('demos/accordions/a-box-remembers-the-fold/?demos-fold-type=exclusive');
  await siteFrame(page).hydrated();
  const demos = page.getByRole('navigation', {name: 'demos'});
  await expect(accordions.rememberedFolds(page).first()).toBeAttached();
  const before = await accordions.rememberedFoldLabels(page);

  await demos.getByRole('link', {name: 'Charts'}).click();
  await page.getByRole('navigation', {name: 'Parts'}).getByRole('link', {name: 'The workspace'}).click();
  await expect(chartsPage(page).priceCard.getByText('$50,001.00')).toBeVisible();
  await page.goBack();
  await page.goBack();

  await expect.poll(() => accordions.rememberedFoldLabels(page)).toEqual(before);
});

test('a reader who follows a tab from a page reached with a dial lands on the tab holding that dial', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('navigation', {name: 'demos'}).getByRole('link', {name: 'Accordions'}).click();

  await expect(page).toHaveURL(/\/demos\/accordions\/\?demos-world=vanilla$/);
});

test('a reader on a part’s page follows the charts tab to its page', async ({page}) => {
  await page.goto('demos/z-index/why-9999-still-loses/');
  await siteFrame(page).hydrated();

  await page.getByRole('navigation', {name: 'demos'}).getByRole('link', {name: 'Charts', exact: true}).click();

  await expect(page).toHaveURL(/demos\/charts\/$/);
});

test.describe('a reader on a phone', {tag: '@iPhone'}, () => {
  test('moves along the course with the tab row, which then names the tab they are on and its neighbors', async ({page}) => {
    await page.goto('demos/z-index/');
    await siteFrame(page).hydrated();
    const row = page.getByRole('navigation', {name: 'demos'});

    await row.getByRole('link', {name: 'Next tab: Drag sort'}).click();

    await expect(page.getByRole('region', {name: 'Drag sort', exact: true})).toBeVisible();
    const current = row.getByRole('link', {name: 'Drag sort', exact: true}).filter({visible: true});
    await expect(current).toBeVisible();
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(row.getByRole('link', {name: 'Previous tab: Z-index'})).toBeVisible();
    await expect(row.getByRole('link', {name: 'Next tab: Charts'})).toBeVisible();
  });
});

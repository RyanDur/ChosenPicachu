import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, chartsPage, demosPage, siteFrame} from './__test_support';

test('the accordion labels survive a visit to the streaming charts', async ({page}) => {
  await chartsPage(page).scriptedMarket([50000, 50001]);
  await page.goto('demos/accordions/a-box-remembers-the-fold/?demos-fold-type=exclusive');
  await siteFrame(page).hydrated();
  await expect(accordions.rememberedFolds(page).first()).toBeAttached();
  const before = await accordions.rememberedFoldLabels(page);

  await demosPage(page).tab('Charts').click();
  await chartsPage(page).partLink('The workspace').click();
  await expect(chartsPage(page).priceShown('$50,001.00')).toBeVisible();
  await page.goBack();
  await page.goBack();

  await expect.poll(() => accordions.rememberedFoldLabels(page)).toEqual(before);
});

test('a reader who follows a tab from a page reached with a dial lands on the tab holding that dial', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await demosPage(page).tab('Accordions').click();

  await expect(page).toHaveURL(/\/demos\/accordions\/\?demos-world=vanilla$/);
});

test('a reader on a part’s page follows the charts tab to its page', async ({page}) => {
  await page.goto('demos/z-index/why-9999-still-loses/');
  await siteFrame(page).hydrated();

  await demosPage(page).tab('Charts').click();

  await expect(page).toHaveURL(/demos\/charts\/$/);
});

test.describe('a reader on a phone', {tag: '@iPhone'}, () => {
  test('moves along the course with the tab row, which then names the tab they are on and its neighbors', async ({page}) => {
    await page.goto('demos/z-index/');
    await siteFrame(page).hydrated();
    const demos = demosPage(page);

    await demos.nextTab('Drag sort').click();

    await expect(demos.section('Drag sort')).toBeVisible();
    await expect(demos.tabShown('Drag sort')).toBeVisible();
    await expect(demos.tabShown('Drag sort')).toHaveAttribute('aria-current', 'page');
    await expect(demos.previousTab('Z-index')).toBeVisible();
    await expect(demos.nextTab('Charts')).toBeVisible();
  });
});

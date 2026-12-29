import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, chartsPage, demosPage, siteFrame} from './__test_support';

test('the accordion labels survive a visit to the streaming charts', async ({page}) => {
  await chartsPage(page).scriptedMarket([50000, 50001]);
  await page.goto('demos/accordions/a-box-remembers-the-fold/?demos-fold-type=exclusive');
  await siteFrame(page).hydrated();
  await expect(accordions.firstRememberedFold(page)).toBeAttached();
  const before = await accordions.rememberedFoldLabels(page);

  await demosPage(page).tab('Charts').click();
  await chartsPage(page).partLink('The workspace').click();
  await expect(chartsPage(page).priceShown('$50,001.00')).toBeVisible();
  await page.goBack();
  await page.goBack();

  await expect.poll(() => accordions.rememberedFoldLabels(page)).toEqual(before);
});

test('a reader on a phone moves along the course with the tab row, which then names the tab they are on and its neighbors', {tag: '@iPhone'}, async ({page}) => {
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

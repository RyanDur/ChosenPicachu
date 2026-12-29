import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, siteFrame} from './__test_support';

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

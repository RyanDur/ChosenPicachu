import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, siteFrame} from './__test_support';

const chooser = 'The request, written';

test('a reader chooses the request written with TypeScript alone and finds it chosen after a reload', async ({page}) => {
  await page.goto('demos/charts/join-the-past/');

  await pillSwitch(page, chooser).choose('with TypeScript alone');
  await expect(page).toHaveURL(/[?&]demos-request=typescript-alone(&|$)/);
  await page.reload();
  await siteFrame(page).hydrated();

  await expect(pillSwitch(page, chooser).pill('with TypeScript alone')).toBeChecked();
});

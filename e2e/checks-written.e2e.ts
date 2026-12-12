import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, siteFrame} from './__test_support';

const chooser = 'The three checks, written';

test('a reader chooses the checks written with TypeScript alone and finds them chosen after a reload', async ({page}) => {
  await page.goto('demos/charts/open-a-socket/');

  await pillSwitch(page, chooser).choose('with TypeScript alone');
  await expect(page).toHaveURL(/[?&]demos-checks=typescript-alone(&|$)/);
  await page.reload();
  await siteFrame(page).hydrated();

  await expect(pillSwitch(page, chooser).pill('with TypeScript alone')).toBeChecked();
});

test('a reader who chooses the checks written with TypeScript alone reads the two tracks first', async ({page}) => {
  await page.goto('demos/charts/open-a-socket/');
  const listing = page.getByRole('figure', {name: 'Script · what it means, and when it runs'});

  await pillSwitch(page, chooser).choose('with TypeScript alone');

  await expect(listing.getByRole('listitem').first()).toContainText('The two tracks');
});

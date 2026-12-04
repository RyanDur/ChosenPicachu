import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {recordPage, siteFrame} from './__test_support';

test('the site nav shows', {tag: '@iPad13Upright'}, async ({page}) => {
  await page.goto('');

  await expect(siteFrame(page).nav).toBeVisible();
});

test('the site nav and Feedback show inside the pages and feedback rail under the real style sheet', {tag: ['@iPadUpright', '@desktop']}, async ({page}) => {
  await page.goto('');
  const rail = page.getByRole('region', {name: 'pages and feedback'});

  await expect(rail.getByRole('navigation', {name: 'site'})).toBeVisible();
  await expect(rail.getByRole('button', {name: 'Feedback'})).toBeVisible();
});

test('Feedback and the site menu show inside the pages and feedback rail under the real style sheet', {tag: '@iPhone'}, async ({page}) => {
  await page.goto('');
  const rail = page.getByRole('region', {name: 'pages and feedback'});

  await expect(rail.getByRole('button', {name: 'Feedback'})).toBeVisible();
  await expect(rail.getByRole('button', {name: 'Menu', exact: true})).toBeVisible();
});

test.describe('the rail says which page the reader is on', {tag: '@desktop'}, () => {
  test('marks the page the reader lands on, even at an address typed without its slash', async ({page}) => {
    await page.goto('users');

    await expect(page).toHaveURL(/\/users\/$/);
    const nav = siteFrame(page).nav;
    await expect(nav.getByRole('link', {name: 'Users'})).toHaveAttribute('aria-current', 'page');
  });

  test('moves the mark to Demos and back to Home, and the followed item keeps focus', async ({page}) => {
    await page.goto('');
    const nav = siteFrame(page).nav;
    const demos = nav.getByRole('link', {name: 'Demos'});
    await demos.focus();

    await page.keyboard.press('Enter');

    await expect(demos).toHaveAttribute('aria-current', 'page');
    await expect(demos).toBeFocused();

    await page.goBack();

    await expect(nav.getByRole('link', {name: 'Home'})).toHaveAttribute('aria-current', 'page');
    await expect(demos).not.toHaveAttribute('aria-current');
  });
});

test.describe('the rail brings the reader back to where they were in each section', {tag: '@desktop'}, () => {
  test('opens Practice on the tab the reader left, after they follow a moment line in the Record', async ({page}) => {
    const site = siteFrame(page);
    await page.goto('practice/behavior/');
    await site.hydrated();
    await site.railLink('Record').click();
    await recordPage(page).storyLineTo('Presentation', '1998 The browsers need to agree').click();
    await expect(page).toHaveURL(/\/record\/\?practice-place=behavior#the-browsers-need-to-agree$/);

    await site.railLink('Practice').click();

    await expect(page).toHaveURL(/\/practice\/behavior\/$/);
  });
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('follows the rail’s home link on a demo part to the home page, holding no place left', async ({page}) => {
    await page.goto('demos/tables/menu/');

    await siteFrame(page).railLink('Home').click();

    await expect(page).toHaveURL(/\/ChosenPicachu\/$/);
  });
});

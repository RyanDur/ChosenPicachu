import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {documentScroll, siteFrame, waysTable} from './__test_support';

const narrowWindow = {width: 320, height: 800};

test('a reader of Open a socket in a narrow window finds each way’s sentences under its name', async ({page}) => {
  const table = waysTable(page);
  await page.setViewportSize(narrowWindow);
  await page.goto('demos/charts/open-a-socket/');
  await siteFrame(page).hydrated();

  expect(await table.sentencesStart('With Maybe')).toBeGreaterThanOrEqual(await table.nameEnds('With Maybe'));
  expect(await table.sentencesStart('With TypeScript alone'))
    .toBeGreaterThanOrEqual(await table.nameEnds('With TypeScript alone'));
});

test('a reader of Join the past in a narrow window finds each way’s sentences under its name', async ({page}) => {
  const table = waysTable(page);
  await page.setViewportSize(narrowWindow);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  expect(await table.sentencesStart('With AsyncResult')).toBeGreaterThanOrEqual(await table.nameEnds('With AsyncResult'));
  expect(await table.sentencesStart('With TypeScript alone'))
    .toBeGreaterThanOrEqual(await table.nameEnds('With TypeScript alone'));
});

test('a reader of Join the past in a narrow window has nothing to scroll to sideways', async ({page}) => {
  await page.setViewportSize(narrowWindow);
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  expect(await documentScroll.leftBeside(page)).toBe(0);
});

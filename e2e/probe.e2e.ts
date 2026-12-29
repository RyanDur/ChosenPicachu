import type {Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {scrolling, siteFrame, wheel} from './__test_support';

const settled = async (page: Page): Promise<number> => {
  await page.waitForTimeout(600);
  return scrolling.documentY(page);
};
const down = async (page: Page, at: string, pixels: number, stays: boolean): Promise<number> => {
  await page.goto(at);
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, pixels);
  return stays ? scrolling.whereTheReaderStaysAMoment(page) : scrolling.documentY(page);
};
const say = (line: string): void => console.log(`PROBE ${line}`);

for (const fault of ['none', 'out', 'early', 'kept']) for (const stays of [false, true]) for (let time = 0; time < 6; time++) {
  const name = `${fault} ${stays ? 'stays' : 'at-once'}`;
  test(`users ${name} ${time}`, {tag: '@webkit'}, async ({page}) => {
    const where = await down(page, `users/?fault=${fault}`, 300, stays);
    await page.reload();
    await siteFrame(page).hydrated();
    say(`users | ${name} | from ${where} | ends ${await settled(page)}`);
  });
  test(`scrolls ${name} ${time}`, {tag: '@webkit'}, async ({page}) => {
    await down(page, `record/?fault=${fault}`, 3000, stays);
    const pageLoads = await siteFrame(page).loadsOnceAsked();
    await page.reload({waitUntil: 'commit'});
    await siteFrame(page).hydrated();
    const opened = await scrolling.documentY(page);
    const where = await wheel.documentDown(page, 100);
    pageLoads();
    await page.waitForLoadState('load');
    say(`scrolls | ${name} | opened at ${opened} | scrolled to ${where} | ends ${await settled(page)}`);
  });
  test(`link ${name} ${time}`, {tag: '@webkit'}, async ({page}) => {
    await down(page, `record/?fault=${fault}`, 3000, stays);
    const pageLoads = await siteFrame(page).loadsOnceAsked();
    await page.reload({waitUntil: 'commit'});
    await siteFrame(page).hydrated();
    await scrolling.clickWhereItIs(page, siteFrame(page).railLink('Practice'));
    await page.waitForURL(/practice\//, {waitUntil: "commit"});
    pageLoads();
    await page.waitForLoadState('load');
    say(`link | ${name} | ends ${await settled(page)}`);
  });
}

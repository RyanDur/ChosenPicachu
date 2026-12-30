import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {practicePage, recordPage, siteFrame} from './__test_support';

const pages = ['Home', 'Record', 'Practice', 'Demos', 'Users', 'Gallery', 'Games', 'Repo'];

test('a reader goes from Home to how a page is built, and on to where the idea came from', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const site = siteFrame(page);
  const practice = practicePage(page);
  const record = recordPage(page);
  await page.goto('');
  await site.hydrated();

  await test.step('the site’s pages are listed in order, with Home marked', async () => {
    await site.bringsUpThePages();

    await expect(site.pageLinks).toHaveText(pages);
    await expect(site.railLink('Home')).toHaveAttribute('aria-current', 'page');
  });

  await test.step('choosing Practice opens it on Structure', async () => {
    await site.railLink('Practice').click();

    await expect(page).toHaveURL(/\/practice\/structure\/$/);
    await expect(practice.title('Structure')).toBeVisible();
  });

  await test.step('Practice is now the page marked', async () => {
    await site.bringsUpThePages();

    await expect(site.railLink('Practice')).toHaveAttribute('aria-current', 'page');
    await page.keyboard.press('Escape');
  });

  await test.step('a link on the Behavior tab leads back to the part of Structure it names', async () => {
    await practice.tab('Behavior').click();
    await expect(practice.title('Behavior')).toBeVisible();
    await practice.link('From the content to the element').click();

    await expect(page).toHaveURL(/\/practice\/structure\/#from-the-content-to-the-element$/);
    await expect(practice.part('From the content to the element')).toBeFocused();
  });

  await test.step('the Behavior story is on the Record', async () => {
    await practice.tradeLink('the Behavior story').click();

    await expect(page).toHaveURL(/\/record\/\?practice-place=structure#behavior$/);
    await expect(record.story('Behavior')).toBeFocused();
  });

  await test.step('a line in a story leads to its moment in the timeline', async () => {
    await record.storyLineTo('Presentation', '1998 The browsers need to agree').click();

    await expect(page).toHaveURL(/\/record\/\?practice-place=structure#the-browsers-need-to-agree$/);
    await expect(record.moment('The browsers need to agree')).toBeFocused();
  });

  await test.step('opening one fuller story closes the one that was open', async () => {
    const first = record.timelineStory(1);
    const second = record.timelineStory(2);
    await record.fullerStoryOf(first).click();
    await expect(record.storyTold(first)).toBeVisible();

    await record.fullerStoryOf(second).click();

    await expect(record.storyTold(second)).toBeVisible();
    await expect(record.storyTold(first)).toBeHidden();
  });
});

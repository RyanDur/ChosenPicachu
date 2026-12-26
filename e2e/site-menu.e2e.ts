import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {clickWhereItIs, devices, siteFrame, tabsTo, twoFramesLater} from './__test_support';

const pages = ['Home', 'Record', 'Practice', 'Demos', 'Users', 'Gallery', 'Games', 'Repo'];

test.describe('the site menu', {tag: '@iPhone'}, () => {
  test('opens on the page’s title, with the site menu in reach and the site’s pages out of sight', async ({page}) => {
    await page.goto('record/');

    await expect(siteFrame(page).title).toHaveText('The record');
    await expect(siteFrame(page).menu).toBeVisible();
    await expect(siteFrame(page).nav).toBeHidden();
  });

  test('the site menu shows the eight pages in order, with the page the reader is on marked', async ({page}) => {
    await page.goto('users/');
    await siteFrame(page).hydrated();

    await siteFrame(page).menu.tap();

    const nav = siteFrame(page).nav;
    await expect(nav.getByRole('link')).toHaveText(pages);
    await expect(nav.getByRole('link', {name: 'Users'})).toHaveAttribute('aria-current', 'page');
  });

  test('the site menu marks the page the reader lands on, even at an address typed without its slash', async ({page}) => {
    await page.goto('users');
    await siteFrame(page).hydrated();

    await siteFrame(page).menu.tap();

    await expect(page).toHaveURL(/\/users\/$/);
    await expect(siteFrame(page).nav.getByRole('link', {name: 'Users'})).toHaveAttribute('aria-current', 'page');
  });

  test('choosing Demos opens it, and the site menu then marks Demos', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).menu.tap();

    await siteFrame(page).nav.getByRole('link', {name: 'Demos'}).tap();

    await expect(page).toHaveURL(/\/demos\//);
    await siteFrame(page).menu.tap();
    await expect(siteFrame(page).nav.getByRole('link', {name: 'Demos'})).toHaveAttribute('aria-current', 'page');
  });

  test('Feedback in the foot opens its dialog', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();

    await siteFrame(page).feedback.tap();

    await expect(page.getByRole('dialog', {name: 'Feedback'})).toBeVisible();
  });

  test('Escape closes the site menu', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).menu.tap();
    await expect(siteFrame(page).nav).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(siteFrame(page).nav).toBeHidden();
  });

  test('a tap outside the site menu closes it', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).menu.tap();
    await expect(siteFrame(page).nav).toBeVisible();

    await page.touchscreen.tap(10, 10);

    await expect(siteFrame(page).nav).toBeHidden();
  });

  test('choosing a page in the site menu opens it and closes the menu', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).menu.tap();

    await siteFrame(page).nav.getByRole('link', {name: 'Record'}).tap();

    await expect(page).toHaveURL(/\/record\/$/);
    await expect(siteFrame(page).nav).toBeHidden();
  });
});

test('Back closes the site menu, and the reader is on the page before', {tag: '@iPhone'}, async ({page}) => {
  const site = siteFrame(page);
  await page.goto('');
  await site.hydrated();
  await site.menu.tap();
  await site.nav.getByRole('link', {name: 'Demos'}).tap();
  await expect(page).toHaveURL(/\/demos\//);
  await site.menu.tap();
  await expect(site.nav).toBeVisible();

  await page.goBack();

  await expect(page).not.toHaveURL(/\/demos\//);
  await expect(site.nav).toBeHidden();
});

test.describe('a keyboard reader', {tag: '@iPhone'}, () => {
  test('opens the site menu, chooses Record, and lands back on Menu', async ({page}) => {
    const site = siteFrame(page);
    await page.goto('');
    await site.hydrated();
    await site.menu.focus();
    await page.keyboard.press('Enter');
    await expect(site.nav).toBeVisible();
    await tabsTo(page, site.nav.getByRole('link', {name: 'Record'}));

    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/record\/$/);
    await expect(page.getByRole('navigation', {name: 'site', includeHidden: true}).getByRole('link', {name: 'Record', includeHidden: true}))
      .toHaveAttribute('aria-current', 'page');
    await expect(site.menu).toBeFocused();
    await expect(site.menu).toBeVisible();
  });
});

test.describe('a split view widened past a phone', {tag: '@iPadSplitView'}, () => {
  test('finds the site nav in the rail', async ({page}) => {
    const site = siteFrame(page);
    await page.goto('');
    await site.hydrated();
    await site.menu.click();
    await expect(site.nav).toBeVisible();

    await page.setViewportSize(devices.iPadUpright.viewport);

    await expect(page.getByRole('region', {name: 'pages and feedback'}).getByRole('navigation', {name: 'site'})).toBeVisible();
  });

  test('keeps a keyboard reader on the link they were on in the menu', async ({page}) => {
    const site = siteFrame(page);
    const record = site.nav.getByRole('link', {name: 'Record'});
    await page.goto('');
    await site.hydrated();
    await site.menu.focus();
    await page.keyboard.press('Enter');
    await tabsTo(page, record);

    await page.setViewportSize(devices.iPadUpright.viewport);

    await expect(record).toBeFocused();
    await expect(record).toBeVisible();
  });

  test('finds the site menu closed once the view is a phone’s width again, though it was opened before the script took over', async ({page}) => {
    const site = siteFrame(page);
    const script = Promise.withResolvers<void>();
    await page.route('**/assets/entry.client-*.js', async route => {
      await script.promise;
      await route.continue();
    });
    await page.goto('', {waitUntil: 'commit'});
    await site.menu.click();
    await expect(site.nav).toBeVisible();
    script.resolve();
    await site.hydrated();
    await page.setViewportSize(devices.iPadUpright.viewport);
    await expect(site.menu).toBeHidden();
    // the browser tells a media query's change in its next rendering step, which a style read doesn't wait for
    await twoFramesLater(page);

    await page.setViewportSize(devices.iPadSplitView.viewport);

    await expect(site.menu).toBeVisible();
    await expect(site.nav).toBeHidden();
  });

  test('finds the site menu closed once the view is a phone’s width again', async ({page}) => {
    const site = siteFrame(page);
    await page.goto('');
    await site.hydrated();
    await site.menu.click();
    await expect(site.nav).toBeVisible();
    await page.setViewportSize(devices.iPadUpright.viewport);

    await page.setViewportSize(devices.iPadSplitView.viewport);

    await expect(site.menu).toBeVisible();
    await expect(site.nav).toBeHidden();
  });
});

test('a Command-click on a page in the site menu opens it in a new tab and leaves the menu open', {tag: '@iPadSplitView'}, async ({page, context}) => {
  const site = siteFrame(page);
  await page.goto('');
  await site.hydrated();
  await site.menu.click();
  await expect(site.nav).toBeVisible();
  const newTab = context.waitForEvent('page');

  await site.nav.getByRole('link', {name: 'Record'}).click({modifiers: ['ControlOrMeta']});

  await expect(await newTab).toHaveURL(/\/record\/$/);
  await expect(site.nav).toBeVisible();
});

test('the site menu keeps Home in reach on a screen too short to show it whole', {tag: '@shortPhoneSideways'}, async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await siteFrame(page).menu.tap();

  await twoFramesLater(page);

  await clickWhereItIs(page, siteFrame(page).nav.getByRole('link', {name: 'Home'}));

  await expect(page).toHaveURL(/\/ChosenPicachu\/$/);
});

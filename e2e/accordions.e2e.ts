import {expect, type Page} from '@playwright/test';
import {accordions, dialRow, pillSwitch, pressTab, type Part, siteFrame} from './__test_support';
import {test} from './__test_support/journey';
import {foldJourneys} from './__test_support/foldJourneys';

test('opening a second details fold closes the first, from the keyboard too', async ({page}) => {
  await page.goto(accordions.showing('the details build'));
  const [first, second] = [accordions.tab(page).partOf('the details build', 0), accordions.tab(page).partOf('the details build', 1)];
  await first.open();
  await foldJourneys.showsItsText(first);

  await second.openByKeyboard();

  await foldJourneys.showsItsText(second);
  await expect(first.words).toBeHidden();
});

test('a second press on the open fold of the details build closes it', async ({page}) => {
  await page.goto(accordions.showing('the details build'));
  const fold = accordions.tab(page).partOf('the details build', 1);
  await fold.open();
  await foldJourneys.showsItsText(fold);

  await fold.close();

  await expect(fold.words).toBeHidden();
});

for (const build of ['the checkbox build', 'the inclusive details build'] as const) {
  test(`a reader opens two parts of ${build} and both stay open`, async ({page}) => {
    await page.goto(accordions.showing(build));
    const [first, second] = [accordions.tab(page).partOf(build, 0), accordions.tab(page).partOf(build, 1)];
    await first.open();
    await foldJourneys.showsItsText(first);

    await second.open();

    await foldJourneys.showsItsText(second);
    await foldJourneys.showsItsText(first);
  });
}

test('a keyboard reader moves through the radio build from its first fold to its second', async ({page}) => {
  await page.goto(accordions.showing('the radio build'));
  const [first, second] = [accordions.tab(page).partOf('the radio build', 0), accordions.tab(page).partOf('the radio build', 1)];
  await expect(second.fold).toBeVisible();
  await first.openByKeyboard();
  await foldJourneys.showsItsText(first);

  await second.openByKeyboard();

  await foldJourneys.showsItsText(second);
  await expect(first.words).toBeHidden();
});

test('a link to the inclusive type opens the tab on it, and it stays after a reload', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=inclusive');
  const inclusive = pillSwitch(page, 'fold type').pill('Inclusive');
  await expect(inclusive).toBeChecked();

  await page.reload();

  await expect(inclusive).toBeChecked();
});

const tabsIntoItsText = async (page: Page, open: Part): Promise<void> => {
  await open.openByKeyboard();
  await foldJourneys.showsItsText(open);

  await pressTab(page);
  await expect(accordions.textOf(open.fold)).toBeFocused();
};

test('a keyboard reader tabs from an open part\'s bar into its text and past a closed part', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await page.goto(accordions.showing('the checkbox build'));
  const tab = accordions.tab(page);
  const [open, closed, next] = [tab.partOf('the checkbox build', 0), tab.partOf('the checkbox build', 1), tab.partOf('the checkbox build', 2)];
  await tabsIntoItsText(page, open);

  await pressTab(page);
  await expect(accordions.boxOn(closed.fold)).toBeFocused();
  await pressTab(page);
  await expect(accordions.boxOn(next.fold)).toBeFocused();
});

test('a keyboard reader tabs from an open radio part into its text and past the closed parts\' text', {tag: ['@chromium', '@webkit']}, async ({page}) => {
  await page.goto(accordions.showing('the radio build'));
  const open = accordions.tab(page).partOf('the radio build', 0);
  await tabsIntoItsText(page, open);

  await pressTab(page);

  await expect(accordions.tab(page).nextAfterTheRadioBuild).toBeFocused();
});

foldJourneys.everyBuild(accordions.builds);
foldJourneys.openAndClose(['the checkbox build', 'the radio build']);

test('with exclusive chosen, opening a second fold of the accordion in HTML alone closes the first', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=exclusive');
  await siteFrame(page).hydrated();
  const [cinder, meadow] = [accordions.tab(page).htmlAloneFold('cinder'), accordions.tab(page).htmlAloneFold('meadow')];

  await cinder.open();
  await meadow.open();

  await expect.poll(meadow.isOpen).toBe(true);
  await expect.poll(cinder.isOpen).toBe(false);
});

test('with inclusive chosen, the accordion in HTML alone keeps two folds open', async ({page}) => {
  await page.goto('demos/accordions/?demos-fold-type=inclusive');
  await siteFrame(page).hydrated();
  const [cinder, meadow] = [accordions.tab(page).htmlAloneFold('cinder'), accordions.tab(page).htmlAloneFold('meadow')];

  await cinder.open();
  await meadow.open();

  await expect.poll(cinder.isOpen).toBe(true);
  await expect.poll(meadow.isOpen).toBe(true);
});

test('a fold of the accordion in HTML alone opens by pointer and closes by keyboard', async ({page}) => {
  await page.goto('demos/accordions/');
  const fold = accordions.tab(page).htmlAloneFold('cinder');
  await expect(fold.words).toBeHidden();

  await fold.open();
  await foldJourneys.showsItsText(fold);
  await fold.closeByKeyboard();

  await expect(fold.words).toBeHidden();
});

test('the accordion in HTML alone opens on its first fold', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/accordions/');
  const [basalt, cinder] = [accordions.tab(page).htmlAloneFold('basalt'), accordions.tab(page).htmlAloneFold('cinder')];

  await foldJourneys.showsItsText(basalt);
  await expect(cinder.words).toBeHidden();
});

test('a reader picks Inclusive in the exhibit’s foot, and two folds of the accordion in HTML alone stay open', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/accordions/');
  const tab = accordions.tab(page);
  const foldType = pillSwitch(page, 'fold type');
  const [cinder, meadow] = [tab.htmlAloneFold('cinder'), tab.htmlAloneFold('meadow')];

  await foldType.choose('Inclusive');
  await expect(foldType.pill('Inclusive')).toBeChecked();
  await cinder.open();
  await meadow.open();

  await expect.poll(cinder.isOpen).toBe(true);
  await expect.poll(meadow.isOpen).toBe(true);
});

test('the Accordions tab’s own page offers no fold motion, which its accordion would not follow', async ({page}) => {
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await expect(accordions.tab(page).dial('fold motion')).toHaveCount(0);
});

const lessMotion = 'If your system asks for less motion, every fold here opens at once, whichever you choose.';

const theFoldChoiceShowsItsName = async (page: Page, name: string, address: string): Promise<void> => {
  await page.goto(address);
  const {row, shownName} = dialRow(page, name);

  await row.scrollIntoViewIfNeeded();

  await expect(shownName, name).toHaveText(name);
  await expect(row).toMatchAriaSnapshot(`
    - listitem:
      - /children: equal
      - group "${name}"
      - status
  `);
};

test.describe('the fold choices', () => {
  test('the fold type choice shows its name, and a screen reader meets its named pills first, then the reading', {tag: '@iPhone'}, ({page}) =>
    theFoldChoiceShowsItsName(page, 'fold type', 'demos/accordions/'));

  test('the fold motion choice shows its name, and a screen reader meets its named pills first, then the reading', {tag: '@iPhone'}, ({page}) =>
    theFoldChoiceShowsItsName(page, 'fold motion', 'demos/accordions/the-measured-height/'));

  test('the fold motion on a part’s page reads the chosen pill, and reads that no fold moves once the reader asks for less motion', {tag: '@desktop'}, async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto('demos/accordions/the-measured-height/?demos-fold-motion=drawer');
    const {reading} = dialRow(page, 'fold motion');
    await reading.scrollIntoViewIfNeeded();

    await expect(reading).toHaveText('The text slides down from under its bar.', {useInnerText: true});
    await expect(reading).toMatchAriaSnapshot('- status: The text slides down from under its bar.');

    await page.emulateMedia({reducedMotion: 'reduce'});

    await expect(reading).toHaveText(lessMotion, {useInnerText: true});
    await expect(reading).toMatchAriaSnapshot(`- status: ${lessMotion}`);
  });
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('opens a fold of the details build on what the platform gives now and reads its words', async ({page}) => {
    await page.goto('demos/accordions/what-the-platform-gives-now/');
    const fold = accordions.tab(page).partOf('the details build', 0);

    await expect(fold.words).toBeHidden();

    await fold.open();

    await expect(fold.words).toBeVisible();
  });
});

test('a reader follows part one from the tab\'s list of parts to its exhibit on the tab', async ({page}) => {
  await page.goto('demos/accordions/');

  await accordions.tab(page).followsInThePanel('An accordion in HTML alone');

  await expect(page).toHaveURL(/#html-alone-heading$/);
});

test('a reader sets the fold type in the exhibit’s foot to inclusive, follows part four, and its page shows inclusive', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/accordions/');

  await pillSwitch(page, 'fold type').choose('Inclusive');
  await accordions.tab(page).followsInThePanel('The measured height');

  await expect(accordions.tab(page).partTitle('The measured height')).toBeVisible();
  await expect.poll(pillSwitch(page, 'fold type').chosen).toBe('Inclusive');
});

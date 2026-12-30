import {expect} from '@playwright/test';
import {accordions, dialReading, partFoot, pillSwitch, tabKey, siteFrame, wheel} from './__test_support';
import {test} from './__test_support/journey';
import {foldText} from './__test_support/foldText';

test('a reader tries the accordion in HTML alone one fold at a time, picks Inclusive to keep them all open, and finds the choice kept on the parts they go on to', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await page.goto('demos/accordions/');
  const tab = accordions.tab(page);
  const [basalt, cinder, meadow] = [tab.htmlAloneFold('basalt'), tab.htmlAloneFold('cinder'), tab.htmlAloneFold('meadow')];

  await test.step('it opens on its first fold', async () => {
    await foldText.showsIn(basalt);
    await expect(cinder.words).toBeHidden();
  });

  await test.step('a second fold closes the first', async () => {
    await cinder.open();

    await foldText.showsIn(cinder);
    await expect(basalt.words).toBeHidden();
  });

  await test.step('with Inclusive chosen, every fold it opens stays open', async () => {
    await pillSwitch(page, 'fold type').choose('Inclusive');
    await expect(pillSwitch(page, 'fold type').pill('Inclusive')).toBeChecked();
    await expect(pillSwitch(page, 'fold type').shownName).toBeInViewport({ratio: 1});
    await foldText.showsIn(basalt);
    await expect(cinder.words).toBeHidden();
    await cinder.open();
    await meadow.open();

    await foldText.showsIn(meadow);
    await foldText.showsIn(cinder);
    await foldText.showsIn(basalt);
  });

  await test.step('the choice is still there after a reload', async () => {
    await page.reload();

    await expect(pillSwitch(page, 'fold type').pill('Inclusive')).toBeChecked();
  });

  await test.step('part four has the choice', async () => {
    await tab.followsInThePanel('The measured height');

    await expect(tab.partTitle('The measured height')).toBeVisible();
    await expect.poll(pillSwitch(page, 'fold type').chosen).toBe('Inclusive');
  });

  await test.step('and shows the name of its second dial', async () => {
    const {shownName} = pillSwitch(page, 'fold motion');
    await shownName.scrollIntoViewIfNeeded();

    await expect(shownName).toBeInViewport({ratio: 1});
  });

  await test.step('opened again by its address, it has both choices', async () => {
    await pillSwitch(page, 'fold motion').choose('Drawer');
    await expect(pillSwitch(page, 'fold motion').pill('Drawer')).toBeChecked();

    await page.reload();

    await expect(pillSwitch(page, 'fold type').pill('Inclusive')).toBeChecked();
    await expect(pillSwitch(page, 'fold motion').pill('Drawer')).toBeChecked();
  });

  await test.step('a fold of the build it teaches opens, and closes', async () => {
    const fold = tab.foldOf('the measured checkbox build', 0);
    await siteFrame(page).hydrated();
    await tab.opensHowItIsBuilt();
    await fold.open();
    await foldText.showsIn(fold);

    await fold.close();

    await expect(fold.words).toBeHidden();
  });

  await test.step('the next part has the choice too, where a fold opened from the keyboard leaves the first one open', async () => {
    await partFoot(page).link('Next: 5. What the platform gives now').click();
    const [first, second] = [tab.foldOf('the inclusive details build', 0), tab.foldOf('the inclusive details build', 1)];
    await expect(tab.titleOf('the inclusive details build')).toBeVisible();
    await first.open();
    await second.openByKeyboard();

    await foldText.showsIn(second);
    await foldText.showsIn(first);
  });
});

test('opening a second details fold closes the first, from the keyboard too, and a second press of Enter closes the open one', async ({page}) => {
  await page.goto(accordions.showing('the details build'));
  const [first, second] = [accordions.tab(page).foldOf('the details build', 0), accordions.tab(page).foldOf('the details build', 1)];
  await first.open();
  await foldText.showsIn(first);

  await second.openByKeyboard();

  await foldText.showsIn(second);
  await expect(first.words).toBeHidden();

  await page.keyboard.press('Enter');
  await expect(second.words).toBeHidden();
});

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('opens a fold of the details build on what the platform gives now and reads its words', async ({page}) => {
    await page.goto('demos/accordions/what-the-platform-gives-now/');
    const fold = accordions.tab(page).foldOf('the details build', 0);
    await expect(fold.words).toBeHidden();

    await fold.open();

    await expect(fold.words).toBeVisible();
  });
});

test('a keyboard reader tabs from an open fold’s bar into its text and past a closed one, and closes the open one', {tag: '@webkit'}, async ({page}) => {
  await page.goto(accordions.showing('the checkbox build'));
  const tab = accordions.tab(page);
  const [open, closed, next] = [tab.foldOf('the checkbox build', 0), tab.foldOf('the checkbox build', 1), tab.foldOf('the checkbox build', 2)];
  await open.openByKeyboard();
  await foldText.showsIn(open);

  await tabKey.press(page);
  await expect(accordions.textOf(open.whole)).toBeFocused();
  await tabKey.press(page);
  await expect(accordions.boxOn(closed.whole)).toBeFocused();
  await tabKey.press(page);
  await expect(accordions.boxOn(next.whole)).toBeFocused();

  await open.closeByKeyboard();
  await expect(open.words).toBeHidden();
});

const paddingUnderTheText = 16;

test('in a narrow window, a reader who turns the wheel over an open fold reads its text to the last line', async ({page}) => {
  await page.setViewportSize({width: 390, height: 900});
  await page.goto(accordions.showing('the checkbox build'));
  const fold = accordions.tab(page).foldOf('the checkbox build', 0);
  const box = accordions.textOf(fold.whole);
  const textBelowItsBox = (): Promise<number> => accordions.textBelow(box, fold.words);
  await fold.open();
  await foldText.showsIn(fold);

  await expect.poll(textBelowItsBox).toBeGreaterThan(paddingUnderTheText);

  await wheel.away(page, {points: () => box.hover(), stillToScroll: textBelowItsBox});

  await expect(box).toBeInViewport({ratio: 1});
  await expect.poll(textBelowItsBox).toBeLessThanOrEqual(1);
});

test('a keyboard reader opens a fold of the radio build, tabs into its text and past the closed folds’ text, and opens the next fold, which closes the first, and goes back up to the Close bar, which closes them all', {tag: '@webkit'}, async ({page}) => {
  await page.goto(accordions.showing('the radio build'));
  const tab = accordions.tab(page);
  const [first, second] = [tab.foldOf('the radio build', 0), tab.foldOf('the radio build', 1)];

  await test.step('Tab goes into the open text, and then past the closed ones', async () => {
    await first.openByKeyboard();
    await foldText.showsIn(first);

    await tabKey.press(page);
    await expect(accordions.textOf(first.whole)).toBeFocused();
    await tabKey.press(page);
    await expect(tab.nextAfterTheRadioBuild).toBeFocused();
  });

  await test.step('the second fold closes the first', async () => {
    await second.openByKeyboard();

    await foldText.showsIn(second);
    await expect(first.words).toBeHidden();
  });

  await test.step('the up arrow goes through the first fold to the Close bar, which leaves them both closed', async () => {
    await second.closeByKeyboard();

    await expect(second.words).toBeHidden();
    await expect(first.words).toBeHidden();
  });
});

const lessMotion = 'If your system asks for less motion, every fold here opens at once, whichever you choose.';

test('the fold motion on a part’s page reads the chosen pill, and reads that no fold moves once the reader asks for less motion', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('demos/accordions/the-measured-height/?demos-fold-motion=drawer');
  const reading = dialReading(page, 'fold motion');
  await reading.scrollIntoViewIfNeeded();

  await expect(reading).toHaveText('The text slides down from under its bar.', {useInnerText: true});
  await expect(reading).toMatchAriaSnapshot('- status: The text slides down from under its bar.');

  await page.emulateMedia({reducedMotion: 'reduce'});

  await expect(reading).toHaveText(lessMotion, {useInnerText: true});
  await expect(reading).toMatchAriaSnapshot(`- status: ${lessMotion}`);
});

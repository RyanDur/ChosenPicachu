import {expect} from '@playwright/test';
import {accordions, assertionPatience, type Fold, pillSwitch} from './__test_support';
import {test} from './__test_support/journey';
import {foldText} from './__test_support/foldText';
import {listedFoldScript} from './__test_support/listedFoldScript';

const layoutRounding = 1;

const narrow = {width: 390, height: 900};

const textBelowItsFold = (fold: Fold): Promise<number> => accordions.textBelow(fold.whole, fold.words);

const settlesWithinRounding = async (measure: () => Promise<number>): Promise<void> =>
  expect(async () => expect(await measure()).toBeLessThanOrEqual(layoutRounding)).toPass({timeout: assertionPatience});

test('an open fold of the measured checkbox build still shows all its text after the window narrows, for a reader who asks for less motion', {tag: '@desktop'}, async ({page}) => {
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const fold = await accordions.tab(page).tallestMeasuredFold();
  await fold.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(fold));

  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(fold));
});

test('a fold of the measured checkbox build closed and at once opened again still shows all its text after the window narrows, and hides it once closed', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const fold = await accordions.tab(page).tallestMeasuredFold();
  await fold.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(fold));

  await fold.closeByKeyboard();
  await expect.poll(fold.isOpen).toBe(false);
  await expect.poll(() => textBelowItsFold(fold)).toBeGreaterThan(layoutRounding);
  await fold.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(fold));
  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(fold));

  await fold.closeByKeyboard();

  await expect(fold.words).toBeHidden();
});

test('a fold of the measured checkbox build opened and at once switched to Static still shows all its text after the window narrows', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const fold = await accordions.tab(page).tallestMeasuredFold();

  await fold.openByKeyboard();
  await pillSwitch(page, 'fold motion').choose('Static');
  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(fold));
});

test('a reader opens one fold of the measured radio build, then another from the keyboard, which closes the first, and closes that from the Close bar', {tag: ['@firefox', '@webkit']}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const build = 'the measured radio build';
  await accordions.tab(page).goToMeasured(build);
  const [first, second] = [accordions.tab(page).foldOf(build, 0), accordions.tab(page).foldOf(build, 1)];
  await expect(first.words).toBeHidden();

  await first.open();
  await foldText.showsIn(first);
  await settlesWithinRounding(() => textBelowItsFold(first));

  await second.openByKeyboard();
  await foldText.showsIn(second);
  await settlesWithinRounding(() => textBelowItsFold(second));
  await expect(first.words).toBeHidden();

  await second.close();
  await expect(second.words).toBeHidden();
});

const pressesNeverReachTheScript = (): void => ['click', 'change'].forEach(press =>
  window.addEventListener(press, event => event.stopImmediatePropagation(), true));

test('with its script never hearing the press, a fold of the measured checkbox build still opens and closes', async ({page}) => {
  await page.addInitScript(pressesNeverReachTheScript);
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const fold = accordions.tab(page).foldOf('the measured checkbox build', 0);

  await fold.open();
  await foldText.showsIn(fold);
  await fold.close();

  await expect(fold.words).toBeHidden();
});

test('with its script never hearing the press, a fold of the measured radio build still opens and closes', async ({page}) => {
  await page.addInitScript(pressesNeverReachTheScript);
  const build = 'the measured radio build';
  await accordions.tab(page).goToMeasured(build);
  const fold = accordions.tab(page).foldOf(build, 0);

  await fold.open();
  await foldText.showsIn(fold);
  await fold.close();

  await expect(fold.words).toBeHidden();
});

test('the fold measured by script shows all its text once opened and once the window narrows, shuts on a second press, and shows it all again on a third', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const fold = await accordions.tab(page).goToTheFoldMeasuredByScript();

  await fold.open();
  await foldText.showsIn(fold);
  await settlesWithinRounding(() => textBelowItsFold(fold));
  await page.setViewportSize(narrow);
  await settlesWithinRounding(() => textBelowItsFold(fold));

  await fold.close();
  await expect(fold.words).toBeHidden();

  await fold.open();
  await foldText.showsIn(fold);
  await settlesWithinRounding(() => textBelowItsFold(fold));
});

test('the fold measured by script shows all its text once opened, and shuts on a second press, for a reader who asks for less motion', async ({page}) => {
  const fold = await accordions.tab(page).goToTheFoldMeasuredByScript();

  await fold.open();
  await foldText.showsIn(fold);
  await settlesWithinRounding(() => textBelowItsFold(fold));

  await fold.close();
  await expect(fold.words).toBeHidden();
});

test('with its script never hearing the press, the fold measured by script still opens and shuts', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.addInitScript(pressesNeverReachTheScript);
  const fold = await accordions.tab(page).goToTheFoldMeasuredByScript();

  await fold.open();
  await foldText.showsIn(fold);

  await fold.close();
  await expect(fold.words).toBeHidden();
});

test('the plain script the page lists slides the fold open to all its text, still shows it after the window narrows, and shuts it on a second press', {tag: ['@firefox', '@webkit']}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const fold = await listedFoldScript.runsInPlaceOfTheSites(page);

  await fold.open();
  await fold.hasSlid();
  await foldText.showsIn(fold);
  await page.setViewportSize(narrow);
  await settlesWithinRounding(() => textBelowItsFold(fold));

  await fold.close();
  await expect(fold.words).toBeHidden();
});

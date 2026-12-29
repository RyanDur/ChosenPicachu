import {expect} from '@playwright/test';
import {accordions, assertionPatience, type Part, pillSwitch, siteFrame} from './__test_support';
import {test} from './__test_support/journey';
import {foldText} from './__test_support/foldText';

const layoutRounding = 1;

const narrow = {width: 390, height: 900};

const textBelowItsFold = (part: Part): Promise<number> => accordions.textBelow(part.fold, part.words);

const settlesWithinRounding = async (measure: () => Promise<number>): Promise<void> =>
  expect(async () => expect(await measure()).toBeLessThanOrEqual(layoutRounding)).toPass({timeout: assertionPatience});

test('an open part of the measured checkbox build still shows all its text after the window narrows, for a reader who asks for less motion', {tag: '@desktop'}, async ({page}) => {
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const part = await accordions.tab(page).tallestMeasuredPart();
  await part.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(part));

  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(part));
});

test('a part of the measured checkbox build closed and at once opened again still shows all its text after the window narrows, and hides it once closed', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const part = await accordions.tab(page).tallestMeasuredPart();
  await part.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(part));

  await part.closeByKeyboard();
  await expect.poll(part.isOpen).toBe(false);
  await expect.poll(() => textBelowItsFold(part)).toBeGreaterThan(layoutRounding);
  await part.openByKeyboard();
  await settlesWithinRounding(() => textBelowItsFold(part));
  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(part));

  await part.closeByKeyboard();

  await expect(part.words).toBeHidden();
});

test('a part of the measured checkbox build opened and at once switched to Static still shows all its text after the window narrows', {tag: '@desktop'}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const part = await accordions.tab(page).tallestMeasuredPart();

  await part.openByKeyboard();
  await pillSwitch(page, 'fold motion').choose('Static');
  await page.setViewportSize(narrow);

  await settlesWithinRounding(() => textBelowItsFold(part));
});

test('a reader opens one part of the measured radio build, then another from the keyboard, which closes the first, and closes that from the Close bar', {tag: ['@firefox', '@webkit']}, async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const build = 'the measured radio build';
  await accordions.tab(page).goToMeasured(build);
  const [first, second] = [accordions.tab(page).partOf(build, 0), accordions.tab(page).partOf(build, 1)];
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

test('with its script never hearing the press, a part of the measured checkbox build still opens and closes', async ({page}) => {
  await page.addInitScript(pressesNeverReachTheScript);
  await accordions.tab(page).goToMeasured('the measured checkbox build');
  const part = accordions.tab(page).partOf('the measured checkbox build', 0);

  await part.open();
  await foldText.showsIn(part);
  await part.close();

  await expect(part.words).toBeHidden();
});

test('with its script never hearing the press, a part of the measured radio build still opens and closes', async ({page}) => {
  await page.addInitScript(pressesNeverReachTheScript);
  const build = 'the measured radio build';
  await accordions.tab(page).goToMeasured(build);
  const part = accordions.tab(page).partOf(build, 0);

  await part.open();
  await foldText.showsIn(part);
  await part.close();

  await expect(part.words).toBeHidden();
});

test.describe('the fold measured by plain script', () => {
  test('shows all its text once opened and once the window narrows, shuts on a second press, and shows it all again on a third', {tag: '@desktop'}, async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    const fold = accordions.plainFold(page);
    await fold.goTo();

    await fold.bar.click();
    await expect(fold.text).toBeVisible();
    await settlesWithinRounding(fold.textBelowItsPanel);
    await page.setViewportSize(narrow);
    await settlesWithinRounding(fold.textBelowItsPanel);

    await fold.bar.click();
    await expect(fold.text).toBeHidden();

    await fold.bar.click();
    await expect(fold.text).toBeVisible();
    await settlesWithinRounding(fold.textBelowItsPanel);
  });

  test('with its script never hearing the press, still opens and shuts', async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.addInitScript(pressesNeverReachTheScript);
    const fold = accordions.plainFold(page);
    await fold.goTo();

    await fold.bar.click();
    await expect(fold.text).toBeVisible();

    await fold.bar.click();
    await expect(fold.text).toBeHidden();
  });

  test('reached by its link on the accordions tab, with its document assembled after the frame first loads, grows to its opened text', async ({page}) => {
    const assembly = Promise.withResolvers<void>();
    await page.route(/\/assemble-[^/]*\.js$/, async route => {
      await assembly.promise;
      await route.continue();
    });
    const fold = accordions.plainFold(page);
    await page.goto('demos/accordions/');
    await siteFrame(page).hydrated();
    await fold.comesByItsLink();
    assembly.resolve();

    await fold.bar.click();

    await settlesWithinRounding(fold.textBelowTheFrame);
  });
});

test('the measured height’s page says the plain fold could not be assembled when its script never arrives', async ({page}) => {
  await page.route('**/assets/assemble-*.js', route => route.abort());

  await page.goto(accordions.measuredHeightPage);

  await expect(accordions.plainFold(page).couldNotBeAssembled).toContainText('the plain fold could not be assembled');
});

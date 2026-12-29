import {Locator, Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {market, pressTab, stoppedClock, terms} from './__test_support';

const aTapShows = async ({word, definition}: {word: Locator; definition: Locator}): Promise<void> => {
  await word.tap();

  await expect(definition).toBeVisible();
};

const theLiveExhibit = 'The table, kept current by a store';

const aTapOnTheLivePartShowsTheDefinition = async (page: Page, term: string): Promise<void> => {
  await page.goto('demos/tables/the-live-table-and-the-store/');
  await aTapShows(await terms(page).definedOnThePart(theLiveExhibit, term));
};

test.describe('tapping a term', {tag: '@iPhone'}, () => {
  test('a tap on store shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'store'));

  test('a tap on middleware shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'middleware'));

  test('a tap on slice shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'slice'));

  test('a tap on reducer shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'reducer'));
});

test.describe('with a definition open', {tag: '@iPhone'}, () => {
  const opened = async (page: Page) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const term = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await term.word.tap();
    await expect(term.definition).toBeVisible();
    return term;
  };

  test('a second tap on the term leaves its definition open', {tag: ['@firefox', '@webkit']}, async ({page}) => {
    await page.clock.install();
    const {word, definition} = await opened(page);

    await word.tap();

    await expect(definition).toBeVisible();
    await page.clock.runFor(1000);
    await expect(definition).toBeVisible();
  });

  test('a tap on the page closes it', {tag: ['@firefox', '@webkit']}, async ({page}) => {
    const {definition} = await opened(page);

    await terms(page).elsewhere.tap();

    await expect(definition).toBeHidden();
  });

  test('Escape closes it', async ({page}) => {
    await page.clock.install();
    const {definition} = await opened(page);

    await page.keyboard.press('Escape');
    await page.clock.runFor(1000);

    await expect(definition).toBeHidden();
  });
});

test.describe('opening a definition', {tag: '@desktop'}, () => {
  test('a mouse resting on a term opens its definition, and leaving it closes it', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');

    await word.hover();
    await expect(definition).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(definition).toBeHidden();
  });

  test('a term stays under a resting mouse as trades arrive, and its definition shows when the reader clicks there', {tag: '@webkit'}, async ({page}) => {
    const live = market(page);
    const clock = stoppedClock(page);
    const trades = await live.sendsTradesWhenTold();
    const areShown = (held: number): Promise<void> => expect(async () => {
      await clock.onePaintLater();
      await expect(live.heldThisHour(held)).toBeAttached({timeout: 100});
    }).toPass();
    await clock.showing(new Date());
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await word.hover();

    await trades.arrive(3);
    await areShown(3);
    await trades.arrive(1);
    await areShown(4);
    await expect(definition).toBeHidden();
    await page.mouse.down();
    await page.mouse.up();

    await expect(definition).toBeVisible();
  });

  test('a click on a term the mouse has just reached, then Escape, leaves its definition closed', async ({page}) => {
    await page.clock.install();
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await word.hover();
    await word.click();
    await expect(definition).toBeVisible();

    await page.keyboard.press('Escape');
    await page.clock.runFor(1000);

    await expect(definition).toBeHidden();
  });

  test('the keyboard reaching a term opens its definition', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');

    await word.focus();
    await pressTab(page, {backwards: true});
    await expect(definition).toBeHidden();

    await pressTab(page);

    await expect(word).toBeFocused();
    await expect(definition).toBeVisible();
  });

  test('Enter on a focused term leaves its definition open', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await word.focus();
    await expect(definition).toBeVisible();

    await page.keyboard.press('Enter');

    await expect(definition).toBeVisible();
  });

  test('Tab away from a term closes its definition', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await word.focus();
    await expect(definition).toBeVisible();

    await pressTab(page);

    await expect(definition).toBeHidden();
  });
});

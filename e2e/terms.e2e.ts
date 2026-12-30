import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {standInMarket, stoppedClock, terms, liveTables} from './__test_support';

const theLiveExhibit = 'The table, kept current by a store';

test.describe('with a definition open', {tag: ['@iPhone', '@firefox', '@webkit']}, () => {
  test('a second tap on the term leaves its definition open', async ({page}) => {
    await page.clock.install();
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).tappedOnThePart(theLiveExhibit, 'middleware');
    await expect(definition).toBeVisible();

    await word.tap();

    await expect(definition).toBeVisible();
    await page.clock.runFor(1000);
    await expect(definition).toBeVisible();
  });

  test('a tap on the page closes it', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {definition} = await terms(page).tappedOnThePart(theLiveExhibit, 'middleware');
    await expect(definition).toBeVisible();

    await terms(page).elsewhere.tap();

    await expect(definition).toBeHidden();
  });
});

test.describe('opening a definition', {tag: '@desktop'}, () => {
  test('a mouse resting on a term opens its definition, and leaving it closes it', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');

    await test.step('resting on the term', async () => {
      await word.hover();
      await expect(definition).toBeVisible();
    });

    await test.step('leaving it', async () => {
      await page.mouse.move(0, 0);
      await expect(definition).toBeHidden();
    });
  });

  test('a term stays under a resting mouse as trades arrive, and its definition shows when the reader clicks there', {tag: '@webkit'}, async ({page}) => {
    const clock = stoppedClock(page);
    const trades = await standInMarket(page).sendsTradesWhenTold();
    await clock.showing(new Date());
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await word.hover();

    await trades.arrive(3);
    await clock.onePaintLater();
    await expect(liveTables.part(page).heldThisHour(3)).toBeAttached();
    await trades.arrive(1);
    await clock.onePaintLater();
    await expect(liveTables.part(page).heldThisHour(4)).toBeAttached();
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
});

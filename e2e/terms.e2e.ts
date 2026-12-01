import {Locator, Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {apart, boxOf, pressTab, siteFrame, terms} from './__test_support';

const aTapShows = async ({word, definition}: {word: Locator; definition: Locator}): Promise<void> => {
  await word.tap();

  await expect(definition).toBeVisible();
};

const theLiveExhibit = 'The table, kept current by a store';

const aTapOnTheLivePartShowsTheDefinition = async (page: Page, term: string): Promise<void> => {
  await page.goto('demos/tables/the-live-table-and-the-store/');
  await aTapShows(await terms(page).definedOnThePart(theLiveExhibit, term));
};

const aTapInAStoryOpenedByATapShowsTheDefinition =
  async (page: Page, tab: string, story: string, term: string): Promise<void> => {
    await page.goto(`demos/${tab}/`);
    await siteFrame(page).hydrated();
    await page.getByRole('heading', {name: story, exact: true}).tap();
    await aTapShows(await terms(page).defined(story, term));
  };

test.describe('tapping a term', {tag: '@iPhone'}, () => {
  test('a tap on store shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'store'));

  test('a tap on middleware shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'middleware'));

  test('a tap on survey, in a story opened by a tap, shows its definition', ({page}) => aTapInAStoryOpenedByATapShowsTheDefinition(page, 'tables/column', 'The trader can move a column', 'survey'));

  test('a tap on reducer shows its definition', ({page}) => aTapOnTheLivePartShowsTheDefinition(page, 'reducer'));

  test('a tap on crossing, in a story opened by a tap, shows its definition', ({page}) => aTapInAStoryOpenedByATapShowsTheDefinition(page, 'drag-and-drop', 'The user can arrange the list by hand', 'crossing'));
});

test.describe('with a definition open', {tag: '@iPhone'}, () => {
  const opened = async (page: Page) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const term = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    await term.word.tap();
    await expect(term.definition).toBeVisible();
    return term;
  };

  test('a second tap on the term leaves its definition open', async ({page}) => {
    const {word, definition} = await opened(page);
    const shut = await terms(page).timesShut(definition);

    await word.tap();

    await expect(definition).toBeVisible();
    expect(await shut(), 'times the definition shut on the second tap').toBe(0);
  });

  test('a tap on the page closes it', async ({page}) => {
    const {definition} = await opened(page);
    const shut = await terms(page).timesShut(definition);
    const place = page.getByRole('heading', {level: 2, name: 'Watch the market live', exact: true});
    await place.scrollIntoViewIfNeeded();
    expect(apart(await boxOf(place), await boxOf(definition)), 'the definition covers the place tapped').toBe(true);

    await place.tap();

    await expect(definition).toBeHidden();
    expect(await shut(), 'times the definition shut on the tap').toBe(1);
  });

  test('Escape closes it', async ({page}) => {
    await page.clock.install();
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');
    const happened = await terms(page).whatHappened(word, definition);
    await word.tap();
    await expect(definition).toBeVisible();

    await page.keyboard.press('Escape');
    await page.clock.runFor(1000);

    await expect(definition, await happened()).toBeHidden();
  });
});

test.describe('opening a definition', {tag: '@desktop'}, () => {
  test('a mouse resting on a term opens its definition, and leaving it closes it', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    const {word, definition} = await terms(page).definedOnThePart(theLiveExhibit, 'middleware');

    await word.hover();
    await expect(definition).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(definition).toBeHidden();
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

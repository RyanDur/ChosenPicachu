import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {dialogExhibit, tabsTo} from './__test_support';

const address = 'demos/z-index/a-modal-with-the-dialog-element/';
const middleOfTheWindow = {down: 'middle', across: 'middle'};

const tabsThroughTheModalAlone = async (page: Page): Promise<void> => {
  const exhibit = dialogExhibit(page);
  await expect(exhibit.cancel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(exhibit.confirm).toBeFocused();

  await tabsTo(page, exhibit.open, {within: 4});

  await expect(exhibit.open).not.toBeFocused();
};

test.describe('with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('a press on Delete card opens the dialog as a modal from the HTML alone, in the middle of the window', async ({page}) => {
    const exhibit = dialogExhibit(page);
    await page.goto(address);

    await exhibit.openTheDialogFromTheHTML();

    await expect.poll(exhibit.placeInTheWindow).toEqual(middleOfTheWindow);
  });

  test('a modal opened from the HTML alone gives the buttons on the page no Tab stop', async ({page}) => {
    const exhibit = dialogExhibit(page);
    await page.goto(address);
    await exhibit.openTheDialogFromTheHTML();

    await tabsThroughTheModalAlone(page);
  });
});

test('the Tab key goes from the little page to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);

  await exhibit.tabFromTheLittlePage();

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a dialog opened with show() lets the Tab key go on past its buttons to Open, on the page behind it', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await page.keyboard.press('Tab');
  await expect(exhibit.confirm).toBeFocused();
  await page.keyboard.press('Tab');

  await expect(exhibit.open).toBeFocused();
});

test('a dialog opened with command="show-modal" gives the buttons on the page no Tab stop while it is open', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await tabsThroughTheModalAlone(page);
});

test('a dialog opened with command="show-modal" closes on Escape', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect(exhibit.dialog).toBeHidden();
});

test('a dialog opened with command="show-modal" closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect(exhibit.dialog).toBeHidden();
});

test('a dialog opened with command="show-modal" closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect(exhibit.dialog).toBeHidden();
});

test('a dialog opened with show() closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect(exhibit.dialog).toBeHidden();
});

test('a dialog opened with show() closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect(exhibit.dialog).toBeHidden();
});

test('a closed modal gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a modal taken away by Back gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openWith('command="show-modal"');
  await exhibit.openTheDialog();

  await page.goBack();

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a dialog opened with show() stays open when only the address’s fragment changes', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  const atTheQuestion = new URL(page.url());
  atTheQuestion.hash = 'the-question';
  await page.goto(atTheQuestion.href);

  await expect(exhibit.dialog).toBeVisible();
});

test('a dialog opened with show() opens under its button, over card two', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.underItsButtonOverCardTwo).toBe(true);
});

test('a dialog opened with command="show-modal" opens in the middle of the window', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);

  await exhibit.openTheDialog();

  await expect.poll(exhibit.placeInTheWindow).toEqual(middleOfTheWindow);
});

test('a dialog left open with show() opens with command="show-modal" after Forward to the command="show-modal" address', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openWith('command="show-modal"');
  await page.goBack();
  await exhibit.showsTheWay('show()');
  await exhibit.openTheDialog();
  await page.goForward();
  await exhibit.showsTheWay('command="show-modal"');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.placeInTheWindow).toEqual(middleOfTheWindow);
});

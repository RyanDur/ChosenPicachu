import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {modalDialogExhibit, tabKey} from './__test_support';

const address = 'demos/z-index/a-modal-with-the-dialog-element/';
const middleOfTheWindow = {down: 'middle', across: 'middle'};

const tabsWithoutReachingOpen = async (page: Page): Promise<void> => {
  const exhibit = modalDialogExhibit(page);
  await expect(exhibit.cancel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(exhibit.confirm).toBeFocused();

  await tabKey.to(page, exhibit.open, {within: 4});

  await expect(exhibit.open).not.toBeFocused();
};

test.describe('with script turned off', {tag: '@serverRendered'}, () => {
  test.use({javaScriptEnabled: false});

  test('a press on Delete card opens the dialog as a modal from the HTML alone, in the middle of the window', async ({page}) => {
    const exhibit = modalDialogExhibit(page);
    await page.goto(address);

    await exhibit.openTheDialogFromTheHTML();

    await expect.poll(exhibit.placeInTheWindow).toEqual(middleOfTheWindow);
  });

  test('a modal opened from the HTML alone keeps Tab from Open, on the page behind it', async ({page}) => {
    const exhibit = modalDialogExhibit(page);
    await page.goto(address);
    await exhibit.openTheDialogFromTheHTML();

    await tabsWithoutReachingOpen(page);
  });
});

test('the Tab key goes from the little page to Delete card', {tag: '@webkit'}, async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);

  await exhibit.tabFromTheLittlePage();

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a dialog opened with show() lets the Tab key go on past its buttons to Open, on the page behind it', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await page.keyboard.press('Tab');
  await expect(exhibit.confirm).toBeFocused();
  await page.keyboard.press('Tab');

  await expect(exhibit.open).toBeFocused();
});

test('a dialog opened with show-modal closes on Cancel', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect(exhibit.dialog).toBeHidden();
});

test('a dialog opened with show-modal closes on Delete', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect(exhibit.dialog).toBeHidden();
});

test('a closed modal gives the focus back to Delete card', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a modal taken away by Back gives the focus back to Delete card', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openWith('show-modal');
  await exhibit.openTheDialog();

  await page.goBack();

  await expect(exhibit.deleteCard).toBeFocused();
});

test('a dialog opened with show() opens under its button, over card two', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.underItsButtonOverCardTwo).toBe(true);
});

test('a dialog left open with show() opens with show-modal after Forward to the show-modal address', async ({page}) => {
  const exhibit = modalDialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openWith('show-modal');
  await page.goBack();
  await exhibit.showsTheWay('show()');
  await exhibit.openTheDialog();
  await page.goForward();
  await exhibit.showsTheWay('show-modal');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.placeInTheWindow).toEqual(middleOfTheWindow);
});

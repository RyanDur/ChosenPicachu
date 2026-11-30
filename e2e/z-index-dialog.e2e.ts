import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {dialogExhibit, hydration} from './__test_support';

const address = 'demos/z-index/a-modal-with-the-dialog-element/';

test('given part 7 before its script runs, Delete card is disabled; once the script runs, the first press opens the dialog', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await hydration(page).holdBack(address);
  await page.goto(address);

  await expect(exhibit.deleteCard).toBeDisabled();
  await hydration(page).release();

  await exhibit.openTheDialog();

  await expect.poll(exhibit.dialogOpen).toBe(true);
});

test('the Tab key goes from the little page to Delete card, Safari included', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);

  await exhibit.tabFromTheLittlePage();

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a dialog opened with show() lets the Tab key go on past its buttons to Open, on the page behind it', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  const stops = await exhibit.tabStops(2);

  expect(stops).toEqual(['Delete', 'Open']);
});

test('a dialog opened with showModal() gives the buttons on the page no Tab stop while it is open', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  const stops = (await exhibit.focusStopsFromOpen(4)).filter(({onThePage}) => onThePage);

  expect(stops.filter(({inTheDialog}) => !inTheDialog)).toEqual([]);
  expect(stops.map(({name}) => name)).toEqual(expect.arrayContaining(['Cancel', 'Delete']));
});

test('a dialog opened with showModal() closes on Escape', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with showModal() closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with showModal() closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with show() closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with show() closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a closed modal gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a modal taken away by Back gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await exhibit.openTheDialog();

  await page.goBack();

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a dialog opened with show() stays open when only the address’s fragment changes', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await page.evaluate(() => { location.hash = 'the-question'; });
  await page.waitForURL(/#the-question$/);

  await expect.poll(exhibit.dialogOpen).toBe(true);
});

test('a dialog opened with show() opens under its button, over card two', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);

  await exhibit.openTheDialog();

  await expect.poll(exhibit.underItsButtonOverCardTwo).toBe(true);
});

test('a dialog opened with showModal() opens in the middle of the window', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

test('a dialog left open with show() opens with showModal() after Forward to the showModal() address', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('showModal()');
  await page.goBack();
  await exhibit.showsTheWay('show()');
  await exhibit.openTheDialog();
  await page.goForward();
  await exhibit.showsTheWay('showModal()');

  await exhibit.openTheDialog();

  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

import {expect} from '@playwright/test';
import {not} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {dialogExhibit} from './__test_support';

const address = 'demos/z-index/a-modal-with-the-dialog-element/';

test.describe('with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('a press on Delete card opens the dialog as a modal from the HTML alone, in the middle of the window', async ({page}) => {
    const exhibit = dialogExhibit(page);
    await page.goto(address);

    await exhibit.openTheDialogFromTheHTML();

    await expect.poll(exhibit.centeredInTheWindow).toBe(true);
  });

  test('a modal opened from the HTML alone gives the buttons on the page no Tab stop', async ({page}) => {
    const exhibit = dialogExhibit(page);
    await page.goto(address);
    await exhibit.openTheDialogFromTheHTML();

    const stops = (await exhibit.focusStopsFromOpen(4)).filter(({onThePage}) => onThePage);

    expect(stops.filter(({inTheDialog}) => not(inTheDialog))).toEqual([]);
    expect(stops.map(({name}) => name)).toEqual(expect.arrayContaining(['Cancel', 'Delete']));
  });
});

test('the Tab key goes from the little page to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);

  await exhibit.tabFromTheLittlePage();

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a dialog opened with show() lets the Tab key go on past its buttons to Open, on the page behind it', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  const stops = await exhibit.tabStops(2);

  expect(stops).toEqual(['Delete', 'Open']);
});

test('a dialog opened with command="show-modal" gives the buttons on the page no Tab stop while it is open', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  const stops = (await exhibit.focusStopsFromOpen(4)).filter(({onThePage}) => onThePage);

  expect(stops.filter(({inTheDialog}) => not(inTheDialog))).toEqual([]);
  expect(stops.map(({name}) => name)).toEqual(expect.arrayContaining(['Cancel', 'Delete']));
});

test('a dialog opened with command="show-modal" closes on Escape', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with command="show-modal" closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with command="show-modal" closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with show() closes on Cancel', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Cancel');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a dialog opened with show() closes on Delete', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await exhibit.closeBy('Delete');

  await expect.poll(exhibit.dialogOpen).toBe(false);
});

test('a closed modal gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openTheDialog();

  await exhibit.closeBy('Escape');

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a modal taken away by Back gives the focus back to Delete card', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openWith('command="show-modal"');
  await exhibit.openTheDialog();

  await page.goBack();

  await expect.poll(exhibit.focusedName).toBe('Delete card');
});

test('a dialog opened with show() stays open when only the address’s fragment changes', async ({page}) => {
  const exhibit = dialogExhibit(page);
  await page.goto(address);
  await exhibit.openWith('show()');
  await exhibit.openTheDialog();

  await page.evaluate(() => { location.hash = 'the-question'; });
  await page.waitForURL(/#the-question$/);

  await expect.poll(exhibit.dialogOpen).toBe(true);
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

  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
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

  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

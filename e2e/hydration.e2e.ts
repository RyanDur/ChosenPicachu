import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {foldText} from './__test_support/foldText';
import {accordions, arrivalPatience, hydration, scrolling, siteFrame} from './__test_support';

const theScriptTakesOver = async (page: Page, address: string): Promise<void> => {
  await page.goto(address);

  await expect(siteFrame(page).feedbackDialog).toBeAttached({timeout: arrivalPatience});
  await scrolling.twoFramesLater(page);
};

test('the script takes over a saved link to a page of the Art Institute’s wall without an error', ({page}) =>
  theScriptTakesOver(page, 'gallery/?gallery-page=1&gallery-size=8&gallery-tab=aic'));

test('the script takes over an old link to a story of the tables without an error', ({page}) =>
  theScriptTakesOver(page, 'demos/tables/sort/#sort-row-story'));

test('a reader whose room fails to load keeps the built page, its words, its folds and its links, and a Feedback button that cannot be pressed until the script arrives', {tag: '@serverRendered'}, async ({page}) => {
  await page.route(/\/assets\/(route|tab)-[^/]+\.js$/, route => route.abort());
  const roomRefused = page.waitForEvent('console', message =>
    message.type() === 'error' && message.text().includes('/demos/accordions/ did not load'));
  await page.goto('demos/accordions/');
  await roomRefused;
  const fold = accordions.tab(page).htmlAloneFold('cinder');

  await expect(accordions.tab(page).exhibitsSource).toBeVisible();
  await fold.open();
  await foldText.showsIn(fold);
  await expect(siteFrame(page).feedback).toHaveAttribute('inert');
  await siteFrame(page).railLink('Record').click();
  await expect(siteFrame(page).title).toHaveText('The record');
});

type Room = {readonly title: string; readonly marked: string};

const theSiteNameThenItsOwnRoom = async (page: Page, address: string, {title, marked}: Room): Promise<void> => {
  const script = hydration(page);
  await script.holdBack(address);

  await test.step('before the script, the site stands under its own name with no words', async () => {
    await page.goto(address);

    await expect(siteFrame(page).title).toHaveText('Chosen Picachu');
    await expect.soft(siteFrame(page).pageWords).toHaveText('');
  });

  await test.step('the script draws the address its own room, with its page marked on the rail', async () => {
    await script.release();

    await expect(siteFrame(page).title).toHaveText(title);
    await expect.soft(siteFrame(page).railLink(marked)).toHaveAttribute('aria-current', 'page');
  });
};

test('a reader at an address with no page meets the site under its own name, and not the words kept for a reader without a script, until the script draws its room', {tag: '@serverRendered'}, ({page}) =>
  theSiteNameThenItsOwnRoom(page, 'games/colorGame', {title: 'No such room', marked: 'Games'}));

test('a reader at a piece’s address meets the site under its own name, and not the words kept for a reader without a script, until the script draws its room', ({page}) =>
  theSiteNameThenItsOwnRoom(page, 'gallery/O9138?gallery-tab=vam', {title: 'Great Bed of Ware', marked: 'Gallery'}));

import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {foldJourneys} from './__test_support/foldJourneys';
import {pages} from './pages';
import {accordions, scrolling, siteFrame} from './__test_support';

const addressesBesideThePages = [
  'gallery/?gallery-page=1&gallery-size=8&gallery-tab=aic', 'gallery/O9138?gallery-tab=vam', 'games/colorGame', 'demos/tables/sort/', 'demos/tables/sort/#sort-row-story',
  'demos/tables/column/?demos-world=vanilla'
];

for (const path of [...pages.map(({path}) => path), ...addressesBesideThePages]) {
  test(`the script takes over /${path} without an error`, {tag: '@serverRendered'}, async ({page}) => {
    await page.goto(path);

    await siteFrame(page).hydrated();
    await scrolling.twoFramesLater(page);
  });
}

test('a reader whose room fails to load keeps the built page, its words, its folds and its links, and a Feedback button that cannot be pressed until the script arrives', {tag: '@serverRendered'}, async ({page}) => {
  await page.route(/\/assets\/(route|tab)-[^/]+\.js$/, route => route.abort());
  const roomRefused = page.waitForEvent('console', message =>
    message.type() === 'error' && message.text().includes('/demos/accordions/ did not load'));
  await page.goto('demos/accordions/');
  await roomRefused;
  const fold = accordions.tab(page).htmlAloneFold('cinder');

  await expect(accordions.tab(page).exhibitsSource).toBeVisible();
  await fold.open();
  await foldJourneys.showsItsText(fold);
  await expect(siteFrame(page).feedback).toHaveAttribute('inert');
  await siteFrame(page).railLink('Record').click();
  await expect(siteFrame(page).title).toHaveText('The record');
});

const theSiteNameBeforeTheScript = async (page: Page, path: string): Promise<void> => {
  await page.route('**/*.js', route => route.abort());
  await page.goto(path);

  await expect(siteFrame(page).title).toHaveText('Chosen Picachu');
  await expect(siteFrame(page).pageWords).toHaveText('');
};

const theScriptDrawsItsRoom = async (page: Page, path: string, title: string, current: string): Promise<void> => {
  await page.goto(path);

  await expect(siteFrame(page).title).toHaveText(title);
  await expect(siteFrame(page).railLink(current)).toHaveAttribute('aria-current', 'page');
};

test('a reader whose script has yet to arrive at an address with no page sees the site under its own name, and not the words kept for a reader without it', {tag: '@serverRendered'}, ({page}) =>
  theSiteNameBeforeTheScript(page, 'games/colorGame'));

test('the script at an address with no page draws its own room, with its page marked on the rail', ({page}) =>
  theScriptDrawsItsRoom(page, 'games/colorGame', 'No such room', 'Games'));

// either server answers an address it has no page for with one 404 page, which the server-rendered run reads at
// games/colorGame
test('a reader whose script has yet to arrive at a piece’s address sees the site under its own name, and not the words kept for a reader without it', ({page}) =>
  theSiteNameBeforeTheScript(page, 'gallery/O9138?gallery-tab=vam'));

test('the script at a piece’s address draws its own room, with its page marked on the rail', {tag: '@serverRendered'}, ({page}) =>
  theScriptDrawsItsRoom(page, 'gallery/O9138?gallery-tab=vam', 'Great Bed of Ware', 'Gallery'));

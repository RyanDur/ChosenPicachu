import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordionPartListings} from '../src/pages/Demos/Accordions/part-pages/accordion-part-listings';
import {chartPartListings} from '../src/pages/Demos/Charts/chart-part-listings';
import {demoTabListings} from '../src/pages/Demos/demo-tab-listings';
import {dragSortPartListings} from '../src/pages/Demos/DragAndDrop/drag-sort-part-listings';
import {galleryListing} from '../src/pages/Gallery/gallery-listing';
import {gamesListing} from '../src/pages/Games/games-listing';
import {homeListing} from '../src/pages/Home/home-listing';
import {practiceTabListings} from '../src/pages/Practice/practice-tab-listings';
import {recordListing} from '../src/pages/Record/record-listing';
import {tablePartListings} from '../src/pages/Demos/Tables/table-part-listings';
import {tableTutorialListings} from '../src/pages/Demos/Tables/table-tutorial-listings';
import {usersListing} from '../src/pages/Users/users-listing';
import {zIndexPartListings} from '../src/pages/Demos/ZIndexDemo/part-pages/z-index-part-listings';

const headOf = (html: string) => ({
  title: html.match(/<title>([^<]*)<\/title>/)?.[1],
  description: html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1]
});

const listed = {
  '': homeListing,
  'users/': usersListing,
  'gallery/': galleryListing,
  'games/': gamesListing,
  ...Object.fromEntries(Object.entries(demoTabListings).map(([tab, listing]) => [`demos/${tab}/`, listing])),
  ...Object.fromEntries(Object.entries(chartPartListings).map(([kind, listing]) => [`demos/charts/${kind}/`, listing])),
  ...Object.fromEntries(Object.entries(tablePartListings).map(([part, listing]) => [`demos/tables/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(tableTutorialListings)
    .map(([tutorial, listing]) => [`demos/tables/${tutorial}/`, listing])),
  ...Object.fromEntries(Object.entries(accordionPartListings).map(([part, listing]) => [`demos/accordions/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(zIndexPartListings).map(([part, listing]) => [`demos/z-index/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(dragSortPartListings).map(([part, listing]) => [`demos/drag-and-drop/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(practiceTabListings).map(([tab, listing]) => [`practice/${tab}/`, listing]))
};

test('a search engine that runs no script reads each page’s own title and description', async ({request}) => {
  const read = await Promise.all(Object.keys(listed).map(async route =>
    [route, headOf(await (await request.get(route)).text())]));

  expect(Object.fromEntries(read)).toEqual(listed);
});

test('a search engine that runs no script reads the Record’s description counting the moments its page tells', async ({request}) => {
  const page = await (await request.get('record/')).text();
  const [, told] = /one sentence said (?:<!-- -->)?([a-z-]+)(?:<!-- -->)? ways/.exec(page) ?? [];

  expect(headOf(page)).toEqual({title: recordListing.title, description: recordListing.descriptionTemplate.replace('{moments}', told)});
});

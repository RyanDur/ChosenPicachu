import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordionPartListings} from '../src/pages/Demos/Accordions/partPages/accordionPartListings';
import {chartPartListings} from '../src/pages/Demos/Charts/partPages/chartPartListings';
import {demoTabListings} from '../src/pages/Demos/tab/demoTabListings';
import {dragSortPartListings} from '../src/pages/Demos/DragAndDrop/partPages/dragSortPartListings';
import {galleryListing} from '../src/pages/Gallery/galleryListing';
import {gamesListing} from '../src/pages/Games/gamesListing';
import {homeListing} from '../src/pages/Home/homeListing';
import {practiceTabListings} from '../src/pages/Practice/practiceTabListings';
import {recordListing} from '../src/pages/Record/recordListing';
import {tablePartListings} from '../src/pages/Demos/Tables/partPages/tablePartListings';
import {tableTutorialListings} from '../src/pages/Demos/Tables/partPages/tableTutorialListings';
import {usersListing} from '../src/pages/Users/usersListing';
import {zIndexPartListings} from '../src/pages/Demos/ZIndex/partPages/zIndexPartListings';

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

test('a search engine that runs no script reads each page’s own title and description', {tag: '@serverRendered'}, async ({request}) => {
  const read = await Promise.all(Object.keys(listed).map(async route =>
    [route, headOf(await (await request.get(route)).text())]));

  expect(Object.fromEntries(read)).toEqual(listed);
});

test('a search engine that runs no script reads the Record’s description counting the moments its page tells', async ({request}) => {
  const page = await (await request.get('record/')).text();
  const [, told] = /one sentence said (?:<!-- -->)?([a-z-]+)(?:<!-- -->)? ways/.exec(page) ?? [];

  expect(headOf(page)).toEqual({title: recordListing.title, description: recordListing.descriptionTemplate.replace('{moments}', told)});
});

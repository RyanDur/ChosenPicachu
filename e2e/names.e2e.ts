import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import names from '../src/navigation/names.json' with {type: 'json'};

const headOf = (html: string) => ({
  title: html.match(/<title>([^<]*)<\/title>/)?.[1],
  description: html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1]
});

const listed = {
  '': names.home,
  'users/': names.users,
  'gallery/': names.gallery,
  'games/': names.games,
  ...Object.fromEntries(Object.entries(names.demos).map(([tab, listing]) => [`demos/${tab}/`, listing])),
  ...Object.fromEntries(Object.entries(names.charts).map(([kind, listing]) => [`demos/charts/${kind}/`, listing])),
  ...Object.fromEntries(Object.entries(names.tableParts).map(([part, listing]) => [`demos/tables/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(names.accordions).map(([part, listing]) => [`demos/accordions/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(names['z-index']).map(([part, listing]) => [`demos/z-index/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(names['drag-and-drop']).map(([part, listing]) => [`demos/drag-and-drop/${part}/`, listing])),
  ...Object.fromEntries(Object.entries(names.practice).map(([tab, listing]) => [`practice/${tab}/`, listing]))
};

test('a search engine that runs no script reads each page’s own title and description', async ({request}) => {
  const read = await Promise.all(Object.keys(listed).map(async route =>
    [route, headOf(await (await request.get(route)).text())]));

  expect(Object.fromEntries(read)).toEqual(listed);
});

test('a search engine that runs no script reads the Record’s description counting the moments its page tells', async ({request}) => {
  const page = await (await request.get('record/')).text();
  const [, told] = /one sentence said (?:<!-- -->)?([a-z-]+)(?:<!-- -->)? ways/.exec(page) ?? [];

  expect(headOf(page)).toEqual({title: names.record.title, description: names.record.descriptionTemplate.replace('{moments}', told)});
});

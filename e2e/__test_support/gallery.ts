import type {Locator, Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import * as schema from 'schemawax';
import {maybe, not} from '@ryandur/sand';
import {boxOf} from './box';
import {inTime} from './inTime';
import {assertionPatience} from './patience';
import {siteFrame} from './site';

const stageAnswers = schema.array(schema.object({
  required: {key: schema.string, contentType: schema.string, body: schema.string}
}));

const wallOfWorks = schema.object({required: {records: schema.array(schema.unknown)}});

const wallOfEight = '/vam/objects/search?page=1&page_size=8&images_exist=true';

const recordedOnTheStage = (key: string) =>
  stageAnswers.forceDecode(JSON.parse(readFileSync('scripts/lighthouse/fixtures/rest.json', 'utf8')))
    .find(answer => answer.key === key);

const theRecordedWall = () => maybe(recordedOnTheStage(wallOfEight)).either(answer => answer, () => {
  throw new Error(`the stage has no recording of ${wallOfEight}`);
});

const theArtInstitutesOpeningPicture = '**/2d484387-2509-5e8e-2c43-22f9981972eb/info.json';

const anyWallOfTheVictoriaAndAlbert = /\/vam\/objects\/search\?/;

const pictureOf = (work: Locator): Locator => work.getByRole('link').getByRole('img');

export const galleryPage = (page: Page) => {
  const doors = page.getByRole('navigation', {name: 'museums'}).getByRole('link');
  const wall = page.getByRole('figure');
  const searchField = page.getByRole('combobox', {name: 'Search', exact: true});
  const museum = page.getByRole('combobox', {name: 'Museum', exact: true});
  const sheet = page.getByRole('group', {name: 'gallery settings'});
  const settingsPanel = page.getByRole('complementary', {name: 'gallery settings'});
  return {
    doors,
    firstDoor: doors.first(),
    door: (place: number): Locator => doors.nth(place - 1),
    doorTo: (museum: string): Locator => doors.filter({hasText: museum}),
    wall,
    firstPiece: wall.first(),
    lastPiece: wall.last(),
    scrollsHalfwayDownTheWall: async (): Promise<void> =>
      wall.nth(Math.floor(await wall.count() / 2)).scrollIntoViewIfNeeded(),
    searchField,
    pageNumber: page.getByRole('spinbutton', {name: 'Page', exact: true}),
    pageSize: page.getByRole('spinbutton', {name: 'Per page', exact: true}),
    searchInTheHeader: page.getByRole('banner').getByRole('combobox', {name: 'Search', exact: true}),
    pageNumberInThePanel: settingsPanel.getByRole('spinbutton', {name: 'Page', exact: true}),
    museum,
    museumChosen: museum.getByRole('option', {selected: true}),
    museumLabel: sheet.getByText('Museum', {exact: true}),
    pageLabel: sheet.getByText('Page', {exact: true}),
    perPageLabel: sheet.getByText('Per page', {exact: true}),
    settings: page.getByRole('button', {name: /^Gallery settings/}),
    museumInTheHeader: (name: string): Locator =>
      page.getByRole('button', {name: /^Gallery settings/}).getByText(name, {exact: true}),
    sheet,
    waysToApplyTheSettings: sheet.getByRole('button'),
    openSettings: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      if (await searchField.isHidden()) await page.getByRole('button', {name: /^Gallery settings/}).click();
      await searchField.waitFor();
    },
    openSettingsByKeyboard: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await page.getByRole('button', {name: /^Gallery settings/}).press('Enter');
      await searchField.waitFor();
    },
    isAboveThePager: async (part: Locator): Promise<boolean> => {
      const {y, height} = await boxOf(part);
      return y + height <= (await boxOf(page.getByRole('contentinfo'))).y;
    },
    isClearOfTheBars: async (part: Locator): Promise<boolean> => {
      const {y, height} = await boxOf(part);
      const bars = [page.getByRole('contentinfo'), page.getByRole('region', {name: 'pages and feedback', exact: true})];
      const tops = await Promise.all(bars.map(async bar => (await boxOf(bar)).y));
      return y >= 0 && tops.every(top => top >= y + height);
    },
    count: page.getByRole('navigation', {name: 'pagination'}).getByRole('status'),
    submitSearch: page.getByRole('button', {name: 'submit search'}),
    resetSearch: page.getByRole('button', {name: 'reset search'}),
    go: page.getByRole('button', {name: 'Go', exact: true}),
    nextPage: page.getByRole('navigation', {name: 'pagination'}).getByRole('link', {name: 'next page'}),
    previousPage: page.getByRole('navigation', {name: 'pagination'}).getByRole('link', {name: 'previous page'}),
    settingsPanel,
    tapSearchLabel: (): Promise<void> => page.getByText('Search', {exact: true}).filter({visible: true}).click(),
    emptyWall: page.getByAltText('the museum answered with nothing'),
    firstPainting: wall.first().getByRole('link').first(),
    picturesNotShown: async (): Promise<string[]> => {
      const missing: string[] = [];
      for (const work of await wall.all()) {
        await work.scrollIntoViewIfNeeded();
        if (not(await inTime(pictureOf(work).waitFor({timeout: assertionPatience})))) {
          missing.push(maybe(await work.getByRole('img', {includeHidden: true}).first().getAttribute('alt')).orElse(''));
        }
      }
      return missing;
    },
    hangPageOneOnEveryPage: async (): Promise<void> => {
      await page.route(/\/vam\/objects\/search\?page=(?!1&)/, route => {
        const asked = new URL(route.request().url());
        asked.searchParams.set('page', '1');
        const pageOne = recordedOnTheStage(`${asked.pathname}${asked.search}`);
        return pageOne ? route.fulfill({contentType: pageOne.contentType, body: pageOne.body}) : route.fallback();
      });
    },
    answerEveryWallFromTheRecording: async (): Promise<void> => {
      const {contentType, body} = theRecordedWall();
      await page.route(anyWallOfTheVictoriaAndAlbert, route => route.fulfill({contentType, body}));
    },
    titleEveryUntitledWork: async (title: string): Promise<void> => {
      const {contentType, body} = theRecordedWall();
      const titled = body.replaceAll('"_primaryTitle":""', `"_primaryTitle":"${title}"`);
      await page.route(anyWallOfTheVictoriaAndAlbert, route => route.fulfill({contentType, body: titled}));
    },
    answerEverySearchWithTwoPages: async (): Promise<void> => {
      const {contentType, body} = theRecordedWall();
      const {records} = wallOfWorks.forceDecode(JSON.parse(body));
      const twoPages = JSON.stringify({info: {record_count: 16, pages: 2, page_size: 8}, records});
      await page.route(anyWallOfTheVictoriaAndAlbert, route =>
        new URL(route.request().url()).searchParams.has('q')
          ? route.fulfill({contentType, body: twoPages})
          : route.fallback());
    },
    answerEverySearchWithNothing: async (): Promise<void> => {
      await page.route(anyWallOfTheVictoriaAndAlbert, route => route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({info: {record_count: 0, pages: 0, page_size: 8}, records: []})
      }));
    },
    holdTheScriptsStillToLoad: async (): Promise<() => void> => {
      const {promise: released, resolve: release} = Promise.withResolvers<void>();
      await page.route('**/assets/*.js', async route => {
        await released;
        await route.continue();
      });
      return release;
    },
    refuseEveryPicture: async (): Promise<void> => {
      await page.route('**/vam-image/*/full/**', route => route.abort());
    },
    pictureOf,
    loadingBars: page.getByRole('progressbar', {name: 'loading gallery'}),
    standInOf: (work: Locator): Locator => work.getByRole('img', {name: / would not load$/}),
    linkOn: (work: Locator): Locator => work.getByRole('link'),
    loadingSignOn: (work: Locator): Locator => work.getByRole('progressbar', {name: 'loading', exact: true}),
    holdEveryPicture: async (): Promise<() => void> => {
      const held: (() => void)[] = [];
      let letGo = false;
      await page.route('**/vam-image/*/full/**', route => {
        if (letGo) return route.fallback();
        return new Promise<void>(released => held.push(() => released(route.fallback())));
      });
      return () => {
        letGo = true;
        held.splice(0).forEach(release => release());
      };
    },
    holdTheWall: async (): Promise<{asked: Promise<void>; hang: () => void}> => {
      const {promise: asked, resolve: ask} = Promise.withResolvers<void>();
      const {promise: hung, resolve: hang} = Promise.withResolvers<void>();
      await page.route(anyWallOfTheVictoriaAndAlbert, async route => {
        ask();
        await hung;
        await route.fallback();
      });
      return {asked, hang};
    },
    holdTheArtInstitute: async (): Promise<void> => {
      await page.route(theArtInstitutesOpeningPicture, () => new Promise<void>(() => undefined));
    },
    searchFor: async (words: string): Promise<void> => {
      await page.getByRole('combobox', {name: 'Search', exact: true}).fill(words);
      await page.getByRole('button', {name: 'submit search'}).click();
    }
  };
};

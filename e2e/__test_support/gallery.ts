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

const wallOfEight = '/vam/objects/search?page=1&page_size=8&images_exist=true';

const recordedOnTheStage = (key: string) =>
  stageAnswers.forceDecode(JSON.parse(readFileSync('scripts/lighthouse/fixtures/rest.json', 'utf8')))
    .find(answer => answer.key === key);

const theRecordedWall = () => maybe(recordedOnTheStage(wallOfEight)).either(answer => answer, () => {
  throw new Error(`the stage has no recording of ${wallOfEight}`);
});

const anyWallOfTheVictoriaAndAlbert = /\/vam\/objects\/search\?/;

const pictureOf = (work: Locator): Locator => work.getByRole('link').getByRole('img');

export const galleryPage = (page: Page) => {
  const museumTabs = page.getByRole('navigation', {name: 'museums'}).getByRole('link');
  const wall = page.getByRole('figure');
  const searchField = page.getByRole('combobox', {name: 'Search', exact: true});
  const museum = page.getByRole('combobox', {name: 'Museum', exact: true});
  const sheet = page.getByRole('group', {name: 'gallery settings'});
  const settingsPanel = page.getByRole('complementary', {name: 'gallery settings'});
  return {
    museumTabs,
    firstMuseumTab: museumTabs.first(),
    museumTab: (place: number): Locator => museumTabs.nth(place - 1),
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
    museumLabel: sheet.getByText('Museum', {exact: true}),
    pageLabel: sheet.getByText('Page', {exact: true}),
    perPageLabel: sheet.getByText('Per page', {exact: true}),
    settings: page.getByRole('button', {name: /^Gallery settings/}),
    museumInTheHeader: (name: string): Locator =>
      page.getByRole('button', {name: /^Gallery settings/}).getByText(name, {exact: true}),
    sheet,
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
    settingsPanel,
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
    searchFor: async (words: string): Promise<void> => {
      await page.getByRole('combobox', {name: 'Search', exact: true}).fill(words);
      await page.getByRole('button', {name: 'submit search'}).click();
    }
  };
};

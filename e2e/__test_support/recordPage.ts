import {maybe, not} from '@ryandur/sand';
import type {Locator, Page} from '@playwright/test';
import {endsInTime} from './endsInTime';
import {finger} from './finger';
import {assertionPatience} from './patience';

const researchFoldOn = (page: Page): Locator => page.getByRole('region', {name: 'The research'}).getByRole('group').first();

const momentOn = (page: Page, title: string): Locator => page.getByRole('list', {name: 'the timeline'})
  .getByRole('listitem').filter({has: page.getByRole('heading', {name: title, exact: true}), hasNot: page.getByRole('list')});

const timelineStoriesOn = (page: Page): Locator => page.getByRole('list', {name: 'the timeline'}).getByRole('group')
  .filter({has: page.getByText('the fuller story')});

const showsAParagraphOrAList = (fold: Locator): Promise<boolean> =>
  endsInTime(fold.getByRole('paragraph').or(fold.getByRole('list')).first().waitFor({timeout: assertionPatience}));

const untappableFolds = async (page: Page): Promise<string[]> => {
  const untappable: string[] = [];
  for (const fold of [...await timelineStoriesOn(page).all(), researchFoldOn(page)]) {
    await finger.tapTheWordsOf(page, fold);
    if (not(await showsAParagraphOrAList(fold))) {
      untappable.push(maybe(await finger.wordsOf(fold).textContent()).orElse(''));
    }
  }
  return untappable;
};

export const recordPage = (page: Page) => ({
  linkToTheDemos: page.getByRole('link', {name: 'the accordions', exact: true}),
  timelineStory: (place: number): Locator => timelineStoriesOn(page).nth(place - 1),
  lastTimelineStory: timelineStoriesOn(page).last(),
  everyTimelineStory: (): Promise<Locator[]> => timelineStoriesOn(page).all(),
  moment: (title: string): Locator => momentOn(page, title),
  titleOfTheMoment: (title: string): Locator => momentOn(page, title).getByRole('heading', {name: title}),
  linkInTheMoment: (title: string, name: string): Locator => momentOn(page, title).getByRole('link', {name}),
  story: (concern: string): Locator => page.getByRole('region', {name: concern, exact: true}),
  storyLineTo: (concern: string, line: string): Locator => page.getByRole('list', {name: `${concern}, the moments it rests on`}).getByRole('link', {name: line, exact: true}),
  timelineScope: '[aria-label="the timeline"]',
  researchFold: researchFoldOn(page),
  untappableFolds: (): Promise<string[]> => untappableFolds(page),
  opensTheResearch: (): Promise<void> => researchFoldOn(page).getByRole('heading', {name: 'The research'}).click(),
  structureResearch: page.getByRole('region', {name: 'structure research', exact: true}),
  fullerStoryOf: (story: Locator): Locator => story.getByText('the fuller story'),
  fullerStoryTold: (moment: Locator): Locator => moment.getByText(/^Style sheets were older than CSS\./),
  storyTold: (story: Locator): Locator => story.getByRole('paragraph').first()
});

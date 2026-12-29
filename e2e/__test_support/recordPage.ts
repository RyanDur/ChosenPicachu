import type {Locator, Page} from '@playwright/test';

const researchFoldOn = (page: Page): Locator => page.getByRole('region', {name: 'The research'}).getByRole('group').first();

const momentOn = (page: Page, title: string): Locator => page.getByRole('list', {name: 'the timeline'})
  .getByRole('listitem').filter({has: page.getByRole('heading', {name: title, exact: true}), hasNot: page.getByRole('list')});

const customElementsParagraphOn = (page: Page): Locator => page.getByText(/^Script covered for structure too/);

const styleInScriptParagraphOn = (page: Page): Locator => page.getByText(/^Script covered for style twice/);

const timelineStoriesOn = (page: Page): Locator => page.getByRole('list', {name: 'the timeline'}).getByRole('group')
  .filter({has: page.getByText('the fuller story')});

export const recordPage = (page: Page) => ({
  title: page.getByRole('heading', {name: 'The record', level: 1}),
  linkToTheDemos: page.getByRole('link', {name: 'the accordions', exact: true}),
  timelineStory: (place: number): Locator => timelineStoriesOn(page).nth(place - 1),
  lastTimelineStory: timelineStoriesOn(page).last(),
  everyTimelineStory: (): Promise<Locator[]> => timelineStoriesOn(page).all(),
  moment: (title: string): Locator => momentOn(page, title),
  titleOfTheMoment: (title: string): Locator => momentOn(page, title).getByRole('heading', {name: title}),
  linkInTheMoment: (title: string, name: string): Locator => momentOn(page, title).getByRole('link', {name}),
  year: (year: string): Locator => page.getByRole('list', {name: 'the timeline'}).getByRole('listitem').filter({has: page.getByRole('list', {name: year})}),
  customElementsParagraph: customElementsParagraphOn(page),
  firstLinkOnCustomElements: customElementsParagraphOn(page).getByRole('link').first(),
  styleInScriptParagraph: styleInScriptParagraphOn(page),
  firstLinkOnStyleInScript: styleInScriptParagraphOn(page).getByRole('link').first(),
  concertLinkTo: (moment: string): Locator => page.getByRole('region', {name: 'The concert'}).getByRole('link', {name: moment}),
  story: (concern: string): Locator => page.getByRole('region', {name: concern, exact: true}),
  storyLinkTo: (concern: string, name: string): Locator => page.getByRole('region', {name: concern, exact: true}).getByRole('link', {name}),
  storyLineTo: (concern: string, line: string): Locator => page.getByRole('list', {name: `${concern}, the moments it rests on`}).getByRole('link', {name: line, exact: true}),
  timelineScope: '[aria-label="the timeline"]',
  researchFold: researchFoldOn(page),
  opensTheResearch: (): Promise<void> => researchFoldOn(page).getByRole('heading', {name: 'The research'}).click(),
  structureResearch: page.getByRole('region', {name: 'structure research', exact: true}),
  fullerStoryOf: (story: Locator): Locator => story.getByText('the fuller story'),
  fullerStoryTold: (moment: Locator): Locator => moment.getByText(/^Style sheets were older than CSS\./),
  storyTold: (story: Locator): Locator => story.getByRole('paragraph').first()
});

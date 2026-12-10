import type {FrameLocator, Locator, Page} from '@playwright/test';
import {dragSortTable} from './drag-sort';
import {assertionPatience} from './patience';
import {siteFrame} from './site';

export type Stage = {name: string; at: string; holder: (page: Page) => Locator | FrameLocator};

const cardAround = (page: Page, frameTitle: string) => {
  const card = page.getByRole('region', {name: 'live aggregations'});
  const vanillaFrame = card.getByTitle(frameTitle).contentFrame();
  return {
    card,
    frame: card.getByTitle(frameTitle),
    vanillaFrame,
    ownTables: card.getByRole('table'),
    vanillaTable: vanillaFrame.getByRole('table')
  };
};

const tablesCard = (page: Page) => cardAround(page, 'the living table, in vanilla');

const columnFrame = (page: Page) => {
  const frame = page.getByTitle('the table whose columns move, in vanilla');
  return {frame, vanillaFrame: frame.contentFrame(), vanillaTable: frame.contentFrame().getByRole('table')};
};

const stages: readonly Stage[] = [
  {name: 'react', at: '/ChosenPicachu/demos/tables/resize/?demos-world=react', holder: page => tablesCard(page).card},
  {name: 'vanilla', at: '/ChosenPicachu/demos/tables/resize/?demos-world=vanilla', holder: page => tablesCard(page).vanillaFrame}
];

const columnPart: Stage = {
  name: 'vanilla',
  at: '/ChosenPicachu/demos/tables/column/?demos-world=vanilla',
  holder: page => columnFrame(page).vanillaFrame
};

const columnPartInReact: Stage = {
  name: 'react',
  at: '/ChosenPicachu/demos/tables/column/?demos-world=react',
  holder: page => tablesCard(page).card
};

const toldTerms = ['The arrangement the store holds:', 'Measured at the grab:', 'The move report, which a screen reader announces:'];

const toldLine = (page: Page, label: string): Locator =>
  page.getByRole('region', {name: 'A column the trader can move'}).getByRole('definition').nth(toldTerms.indexOf(label));

const stagesWith = (dials: string): readonly Stage[] =>
  stages.map(stage => ({...stage, name: `${stage.name}, ${dials}`, at: `${stage.at}&${dials}`}));

const opened = async (page: Page, {at, holder}: Pick<Stage, 'at' | 'holder'>, {patience = assertionPatience} = {}) => {
  await page.goto(at);
  const table = dragSortTable(page, holder(page));
  await table.columnHeader('trades').waitFor({timeout: patience});
  await siteFrame(page).hydrated();
  return table;
};

export const tableWorlds = {
  stages,
  stagesWith,
  card: tablesCard,
  columnFrame,
  opened,
  columnPart,
  columnPartInReact,
  toldLine
};

import type {FrameLocator, Locator, Page} from '@playwright/test';
import {dragSortTable} from './drag-sort';
import {assertionPatience} from './patience';
import {siteFrame} from './site';

export type Stage = {name: string; at: string; holder: (page: Page) => Locator | FrameLocator};

const tablesCard = (page: Page) => {
  const card = page.getByRole('region', {name: 'live aggregations'});
  const vanillaFrameShown = page.getByTitle('the table whose columns resize, in vanilla');
  const vanillaFrame = vanillaFrameShown.contentFrame();
  return {
    card,
    vanillaFrameShown,
    vanillaFrame,
    ownTables: card.getByRole('table'),
    vanillaTable: vanillaFrame.getByRole('table')
  };
};

const columnFrame = (page: Page) => {
  const vanillaFrame = page.getByTitle('the table whose columns move, in vanilla').contentFrame();
  return {vanillaFrame, vanillaTable: vanillaFrame.getByRole('table')};
};

const menuFrame = (page: Page) => {
  const vanillaFrameShown = page.getByTitle('the table ordered by a measure, in vanilla');
  return {vanillaFrameShown, vanillaFrame: vanillaFrameShown.contentFrame()};
};

const resizePartInVanilla: Stage = {
  name: 'vanilla',
  at: '/ChosenPicachu/demos/tables/resize/?demos-world=vanilla',
  holder: page => tablesCard(page).vanillaFrame
};

const resizePartInReact: Stage = {
  name: 'react',
  at: '/ChosenPicachu/demos/tables/resize/?demos-world=react',
  holder: page => tablesCard(page).card
};

const stages: readonly Stage[] = [resizePartInReact, resizePartInVanilla];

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

const menuPartInVanilla: Stage = {
  name: 'vanilla',
  at: '/ChosenPicachu/demos/tables/menu/?demos-world=vanilla',
  holder: page => menuFrame(page).vanillaFrame
};

const menuPart: readonly Stage[] = [
  {name: 'react', at: '/ChosenPicachu/demos/tables/menu/?demos-world=react', holder: page => tablesCard(page).card},
  menuPartInVanilla
];

const rowPart: readonly Stage[] = [
  {name: 'react', at: '/ChosenPicachu/demos/tables/row/?demos-world=react', holder: page => tablesCard(page).card},
  {
    name: 'vanilla',
    at: '/ChosenPicachu/demos/tables/row/?demos-world=vanilla',
    holder: page => page.getByTitle('the table whose rows move, in vanilla').contentFrame()
  }
];

const columnToldTerms = ['The arrangement the store holds:', 'Measured at the grab:', 'The move report, which a screen reader announces:'];

const movedRowsToldTerms = columnToldTerms;

const rowsToldTerms = ['The arrangement the store holds:', 'The order the read hands the table:', 'Measured at the grab:',
  'The move report, which a screen reader announces:'];

const widenedToldTerms = ['The arrangement the store holds:', 'The order the read hands the table:',
  'The shares the table holds:', 'Measured at the grab:', 'The move report, which a screen reader announces:'];

const placeOf = (terms: readonly string[], label: string): number => {
  if (terms.includes(label)) return terms.indexOf(label);
  throw new Error(`"${label}" is not one of the told terms: ${terms.join(' ')}`);
};

const toldLineIn = (page: Page, exhibit: string, terms: readonly string[], label: string): Locator =>
  page.getByRole('region', {name: exhibit}).getByRole('definition').nth(placeOf(terms, label));

const toldLine = (page: Page, label: string): Locator => toldLineIn(page, 'A column that moves while the numbers keep arriving', columnToldTerms, label);

const movedRowsToldLine = (page: Page, label: string): Locator =>
  toldLineIn(page, 'A row the trader can put on top', movedRowsToldTerms, label);

const rowsToldLine = (page: Page, label: string): Locator =>
  toldLineIn(page, 'A table that keeps its rows in order', rowsToldTerms, label);

const widenedToldLine = (page: Page, label: string): Locator =>
  toldLineIn(page, 'A column the trader can widen', widenedToldTerms, label);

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
  menuFrame,
  opened,
  columnPart,
  columnPartInReact,
  menuPart,
  menuPartInVanilla,
  resizePartInReact,
  resizePartInVanilla,
  rowPart,
  toldLine,
  movedRowsToldLine,
  rowsToldLine,
  widenedToldLine
};

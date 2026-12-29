import type {FrameLocator, Locator, Page} from '@playwright/test';
import {dragSortTable} from './dragSortTable';
import {assertionPatience} from './patience';
import {siteFrame} from './siteFrame';
import {boxOf} from './box';

export type Stage = {name: string; at: string; holder: (page: Page) => Locator | FrameLocator};

const tablesCard = (page: Page) => {
  const card = page.getByRole('region', {name: 'live aggregations'});
  const vanillaFrameShown = page.getByTitle('the table whose columns resize, in vanilla');
  const vanillaFrame = vanillaFrameShown.contentFrame();
  return {
    card,
    vanillaFrameShown,
    vanillaFrame,
    couldNotBeAssembled: page.getByRole('alert').filter({hasText: 'the table could not be assembled'}),
    ownTables: card.getByRole('table'),
    vanillaTable: vanillaFrame.getByRole('table')
  };
};

const columnFrame = (page: Page) => {
  const vanillaFrame = page.getByTitle('the table whose columns move, in vanilla').contentFrame();
  return {
    vanillaFrame,
    vanillaView: vanillaFrame.getByRole('region', {name: 'live aggregations'}),
    vanillaTable: vanillaFrame.getByRole('table')
  };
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

const columnPartInVanilla: Stage = {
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

const menuPartInReact: Stage = {
  name: 'react',
  at: '/ChosenPicachu/demos/tables/menu/?demos-world=react',
  holder: page => tablesCard(page).card
};

const menuPart: readonly Stage[] = [menuPartInReact, menuPartInVanilla];

type RowStage = Stage & {viewStartsAt: (page: Page) => Promise<number>};

const rowFrame = (page: Page): FrameLocator => page.getByTitle('the table whose rows move, in vanilla').contentFrame();

const rowPartInReact: RowStage = {
  name: 'react',
  at: '/ChosenPicachu/demos/tables/row/?demos-world=react',
  holder: page => tablesCard(page).card,
  viewStartsAt: () => Promise.resolve(0)
};

const rowPartInVanilla: RowStage = {
  name: 'vanilla',
  at: '/ChosenPicachu/demos/tables/row/?demos-world=vanilla',
  holder: rowFrame,
  viewStartsAt: async page => (await boxOf(rowFrame(page).getByRole('region', {name: 'live aggregations'}))).y
};

const rowsAsTold = async (page: Page, {holder, viewStartsAt}: RowStage): Promise<string> => {
  const [, ...bodyRows] = await holder(page).getByRole('row').all();
  const rows = await Promise.all(bodyRows.map(row => boxOf(row)));
  const topOfTheView = await viewStartsAt(page);
  return `the rows start ${Math.round(rows[0].y - topOfTheView)}px from the top, and they are ${
    rows.map(({height}) => Math.round(height)).join(', ')}px tall.`;
};

const toldLineIn = (page: Page, exhibit: string, label: string): Locator =>
  page.getByRole('region', {name: exhibit}).getByRole('paragraph').filter({hasText: new RegExp(`^${label}`)});

const toldLine = (page: Page, label: string): Locator =>
  toldLineIn(page, 'A column that moves while the numbers keep arriving', label);

const movedRowsToldLine = (page: Page, label: string): Locator => toldLineIn(page, 'A row the trader can put on top', label);

const rowsToldLine = (page: Page, label: string): Locator => toldLineIn(page, 'A table that keeps its rows in order', label);

const widenedToldLine = (page: Page, label: string): Locator => toldLineIn(page, 'A column the trader can widen', label);

const everyShareAddingUp = new RegExp(`^The shares the table holds: ${
  ['lookback', 'trades', 'buys', 'sells', 'volume', 'vwap', 'change'].map(name => `${name} \\d+(\\.\\d{1,2})?%`).join(', ')
}\\. They add up to 100%\\.$`);

const sharesWithStepsToGive = 'demos-shares=lookback:17,trades:14.5,buys:13.5,sells:11,volume:13,vwap:11.5,change:19.5';

const withStepsToGive = (stage: Stage): Stage => ({...stage, at: `${stage.at}&${sharesWithStepsToGive}`});

const opened = async (page: Page, {at, holder}: Pick<Stage, 'at' | 'holder'>, {patience = assertionPatience} = {}) => {
  await page.goto(at);
  const table = dragSortTable(page, holder(page));
  await table.columnHeader('trades').waitFor({timeout: patience});
  await siteFrame(page).hydrated();
  return table;
};

export const tableWorlds = {
  stages,
  withStepsToGive,
  card: tablesCard,
  columnFrame,
  menuFrame,
  opened,
  columnPartInVanilla,
  columnPartInReact,
  menuPart,
  menuPartInReact,
  menuPartInVanilla,
  resizePartInReact,
  resizePartInVanilla,
  rowPartInReact,
  rowPartInVanilla,
  rowsAsTold,
  toldLine,
  everyShareAddingUp,
  movedRowsToldLine,
  rowsToldLine,
  widenedToldLine
};

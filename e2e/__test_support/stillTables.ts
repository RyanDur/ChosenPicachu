import {expect, type FrameLocator, type Locator, type Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {market} from './market';
import {siteFrame} from './site';

type Widths = 'sized' | 'dealt';
type Parts = {page: Page; world: string; holder: Page | FrameLocator; shown: Locator};

const frameTitle = 'the still table, in vanilla';
const tableIn = (holder: Page | FrameLocator): Locator => holder.getByRole('table', {name: 'Totals by lookback'});

const stillTableOf = ({page, world, holder, shown}: Parts) => {
  const table = tableIn(holder);
  const thisHour = table.getByRole('row', {name: /this hour/}).getByRole('cell');

  const vwapStartsAt = async (): Promise<number> => {
    const vwap = table.getByRole('columnheader', {name: 'vwap'});
    await expect(vwap).toBeVisible();
    const box = await vwap.boundingBox();
    expect(box).not.toBeNull();
    return maybe(box).map(({x}) => x).orElse(Number.NaN);
  };

  const vwapAcrossAPress = async (widths: Widths): Promise<readonly [number, number]> => {
    await market(page).answers();
    await page.goto(`demos/tables/the-still-table/?demos-world=${world}&demos-widths=${widths}&demos-numbers=set-1`);
    await siteFrame(page).hydrated();
    await expect(thisHour.first()).toHaveText('702');
    await expect(shown).toBeVisible();
    const before = await vwapStartsAt();

    await page.getByRole('button', {name: 'show other numbers'}).click();

    await expect(thisHour.first()).toHaveText('755');
    return [before, await vwapStartsAt()];
  };

  return {
    table,
    shown,
    thisHour,
    refusal: holder.getByText('The market didn’t answer. Reload to try again.'),
    vwapStartsAt,
    vwapAcrossAPress
  };
};

export const stillTables = {
  react: (page: Page) => stillTableOf({page, world: 'react', holder: page, shown: tableIn(page)}),
  vanilla: (page: Page) => stillTableOf({page, world: 'vanilla', holder: page.getByTitle(frameTitle).contentFrame(),
    shown: page.getByTitle(frameTitle)})
};

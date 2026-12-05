import {expect, type Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {market} from './market';
import {siteFrame} from './site';

type World = 'react' | 'vanilla';
type Widths = 'sized' | 'dealt';

const frameTitle = 'the still table, in vanilla';

export const stillTable = (page: Page, world: World) => {
  const holder = world === 'vanilla' ? page.getByTitle(frameTitle).contentFrame() : page;
  const table = holder.getByRole('table', {name: 'Totals by lookback'});
  const shown = world === 'vanilla' ? page.getByTitle(frameTitle) : table;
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
    thisHour,
    refusal: holder.getByText('The market didn’t answer. Reload to try again.'),
    vwapAcrossAPress
  };
};

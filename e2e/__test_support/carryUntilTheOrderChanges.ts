import type {Page} from '@playwright/test';
import {not} from '@ryandur/sand';
import {stepUntilTheOrderChanges} from './stepUntilTheOrderChanges';
import type {Point} from './point';

export const carryUntilTheOrderChanges = async (
  page: Page, from: Point, to: Point, order: () => Promise<string[]>
): Promise<void> => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  const {orderChanged, orderBefore} = await stepUntilTheOrderChanges(page, from, to, order);
  if (not(orderChanged)) throw new Error(`the order never changed: still ${orderBefore} after carrying across`);
};

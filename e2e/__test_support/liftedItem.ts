import type {Locator} from '@playwright/test';

const nearlyNothing = 0.01;

const hasFaded = (item: Locator): Promise<boolean> =>
  item.evaluate((element, faded) => Number(getComputedStyle(element).opacity) <= faded, nearlyNothing);

export const liftedItem = {hasFaded};

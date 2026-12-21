import type {Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {boxOf} from './box';

const aScrollbar = 16;

const nearer = <Edge extends string>(first: Edge, last: Edge, toTheFirst: number, toTheLast: number): Edge | 'middle' => {
  if (Math.abs(toTheFirst - toTheLast) <= aScrollbar) return 'middle';
  return toTheFirst < toTheLast ? first : last;
};

type Place = {down: 'top' | 'middle' | 'bottom'; across: 'left' | 'middle' | 'right'};

const heightOf = (page: Page): number => maybe(page.viewportSize()).map(({height}) => height).orElse(0);

const placeOf = async (page: Page, shown: Locator): Promise<Place> => {
  await shown.waitFor();
  const {x, y, width, height} = await boxOf(shown);
  const wide = maybe(page.viewportSize()).map(size => size.width).orElse(0);
  return {
    down: nearer('top', 'bottom', y, heightOf(page) - (y + height)),
    across: nearer('left', 'right', x, wide - (x + width))
  };
};

// in line with the exhibit's own padding, so the wheel turns the page and never a little page inside the exhibit
const pointsBesideWhatItHolds = async (page: Page, exhibit: Locator): Promise<void> =>
  page.mouse.move((await boxOf(exhibit)).x + 4, heightOf(page) / 2);

type InTheWindow = {
  placeOf: typeof placeOf;
  heightOf: typeof heightOf;
  pointsBesideWhatItHolds: typeof pointsBesideWhatItHolds;
};

export const inTheWindow: InTheWindow = {placeOf, heightOf, pointsBesideWhatItHolds};

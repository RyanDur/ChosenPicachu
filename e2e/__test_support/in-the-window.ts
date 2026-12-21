import type {Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {boxOf} from './box';

const aPixelOffTheMiddle = 2;

const besideAnEdge = 24;

type Sits<Edge> = Edge | 'middle' | 'neither';

const sits = <Edge extends string>(first: Edge, last: Edge, toTheFirst: number, toTheLast: number): Sits<Edge> => {
  if (Math.round(Math.min(toTheFirst, toTheLast)) < 0) return 'neither';
  if (Math.abs(toTheFirst - toTheLast) <= aPixelOffTheMiddle) return 'middle';
  if (toTheFirst <= besideAnEdge) return first;
  return toTheLast <= besideAnEdge ? last : 'neither';
};

type Place = {down: Sits<'top' | 'bottom'>; across: Sits<'left' | 'right'>};

const heightOf = (page: Page): number => maybe(page.viewportSize()).map(({height}) => height).orElse(0);

const placeOf = async (page: Page, shown: Locator): Promise<Place> => {
  await shown.waitFor();
  const {x, y, width, height} = await boxOf(shown);
  const laidOut = await boxOf(page.getByRole('document'));
  return {
    down: sits('top', 'bottom', y, heightOf(page) - (y + height)),
    across: sits('left', 'right', x - laidOut.x, laidOut.x + laidOut.width - (x + width))
  };
};

const insideTheExhibitsPadding = 4;

const pointsBesideWhatItHolds = async (page: Page, exhibit: Locator): Promise<void> =>
  page.mouse.move((await boxOf(exhibit)).x + insideTheExhibitsPadding, heightOf(page) / 2);

type InTheWindow = {
  placeOf: typeof placeOf;
  heightOf: typeof heightOf;
  pointsBesideWhatItHolds: typeof pointsBesideWhatItHolds;
};

export const inTheWindow: InTheWindow = {placeOf, heightOf, pointsBesideWhatItHolds};

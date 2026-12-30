import type {Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {boxOf} from './box';

const middleTolerancePixels = 2;

const edgeReachPixels = 24;

type EdgePlace<Edge> = Edge | 'middle' | 'neither';

const sits = <Edge extends string>(
  first: Edge, last: Edge, firstDistancePixels: number, lastDistancePixels: number
): EdgePlace<Edge> => {
  if (Math.round(Math.min(firstDistancePixels, lastDistancePixels)) < 0) return 'neither';
  if (Math.abs(firstDistancePixels - lastDistancePixels) <= middleTolerancePixels) return 'middle';
  if (firstDistancePixels <= edgeReachPixels) return first;
  return lastDistancePixels <= edgeReachPixels ? last : 'neither';
};

type Place = {down: EdgePlace<'top' | 'bottom'>; across: EdgePlace<'left' | 'right'>};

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

const paddingInsetPixels = 4;

const pointsInsideTheEdgeOf = async (page: Page, exhibit: Locator): Promise<void> =>
  page.mouse.move((await boxOf(exhibit)).x + paddingInsetPixels, heightOf(page) / 2);

type BrowserWindow = {
  placeOf: typeof placeOf;
  heightOf: typeof heightOf;
  pointsInsideTheEdgeOf: typeof pointsInsideTheEdgeOf;
};

export const browserWindow: BrowserWindow = {placeOf, heightOf, pointsInsideTheEdgeOf};

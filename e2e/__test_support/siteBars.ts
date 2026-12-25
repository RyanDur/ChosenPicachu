import type {Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import type {Box} from './box';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';

export type BarsEdge = {readonly side: 'top' | 'bottom'; readonly at: number};

type Room = {readonly top: number; readonly bottom: number};

const standingBoxes = async (bars: Locator[]): Promise<Box[]> =>
  (await Promise.all(bars.map(bar => bar.boundingBox()))).flatMap(box => maybe(box).either(shown => [shown], () => []));

export const siteBars = (page: Page) => {
  const bars = [
    page.getByRole('banner'),
    page.getByRole('navigation', {name: 'demos', exact: true}),
    page.getByRole('region', {name: 'pages and feedback', exact: true})
  ];
  const barsIn = async (): Promise<{height: number; above: Box[]; below: Box[]}> => {
    const height = inTheWindow.heightOf(page);
    const boxes = await standingBoxes(bars);
    return {
      height,
      above: boxes.filter(({y, height: tall}) => y >= 0 && y + tall <= height / 2),
      below: boxes.filter(({y, height: tall}) => y >= height / 2 && y + tall <= height + 1)
    };
  };
  const roomBetween = async (): Promise<Room> => {
    const {height, above, below} = await barsIn();
    return {
      top: Math.max(0, ...above.map(({y, height: tall}) => y + tall)),
      bottom: Math.min(height, ...below.map(({y}) => y))
    };
  };
  return {
    edge: async (): Promise<BarsEdge> => {
      const {below} = await barsIn();
      const {top, bottom} = await roomBetween();
      return below.length > 0 ? {side: 'bottom', at: bottom} : {side: 'top', at: top};
    },
    cover: async (shown: Locator): Promise<boolean> => {
      const [{y, height}, {top, bottom}] = await Promise.all([boxOf(shown), roomBetween()]);
      return Math.round(Math.max(0, top - y) + Math.max(0, y + height - bottom)) > 0;
    }
  };
};

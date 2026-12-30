import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {browserWindow} from './browserWindow';
import {pillSwitch} from './pillSwitch';
import {siteFrame} from './siteFrame';
import type {BarsEdge} from './siteBars';
import {siteBars} from './siteBars';
import {paintWait} from './paintWait';
import {wheel} from './wheel';

const edgeGapPixels = 8;
const buttonStripHeightPixels = 10;
const stripPressDepthPixels = 5;

export type MenuStep = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

export const anchoredMenuExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu, beside its button', exact: true});
  const steps = pillSwitch(page, 'Build the menu');
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const bars = siteBars(page);
  const wheelsSortByBeside = async (barsEdge: () => Promise<BarsEdge>, past: number): Promise<BarsEdge> => {
    await wheel.away(page, {
      points: () => browserWindow.pointsInsideTheEdgeOf(page, exhibit),
      stillToScroll: async () => {
        const [button, edge] = await Promise.all([boxOf(sortBy), barsEdge()]);
        return edge.side === 'bottom' ? button.y - (edge.at + past) : button.y + button.height - (edge.at - past);
      }
    });
    return barsEdge();
  };
  const bottomOfTheView = async (): Promise<number> => {
    const edge = await bars.edge();
    return edge.side === 'bottom' ? edge.at : browserWindow.heightOf(page);
  };
  const bringSortByTo = async (aboveTheBottom: number, bottom: () => Promise<number>): Promise<void> => {
    await sortBy.scrollIntoViewIfNeeded();
    await wheel.away(page, {
      points: () => browserWindow.pointsInsideTheEdgeOf(page, exhibit),
      stillToScroll: async () => {
        const [{y, height}, at] = await Promise.all([boxOf(sortBy), bottom()]);
        return y + height - (at - aboveTheBottom);
      }
    });
  };
  const bottomOfTheWindow = async (): Promise<number> => browserWindow.heightOf(page);
  const sortByDownTheLittlePage = async (): Promise<number> => {
    const [button, holder] = await Promise.all([boxOf(sortBy), boxOf(littlePage)]);
    return button.y - holder.y;
  };
  return {
    stepsTo: (step: MenuStep): Promise<void> => steps.choose(step),
    open: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await sortBy.click();
      await list.waitFor();
    },
    openNearTheBottomOfTheView: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await bringSortByTo(edgeGapPixels, bottomOfTheView);
      // Playwright's click in Chromium first scrolls a button that sits inside the root's scroll-padding
      const {x, y, width, height} = await boxOf(sortBy);
      await page.mouse.click(x + width / 2, y + height / 2);
      await list.waitFor();
    },
    openWithRoomBelow: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await bringSortByTo(300, bottomOfTheWindow);
      await sortBy.click();
      await list.waitFor();
    },
    wheelsSortByOutOfTheLittlePage: async (): Promise<void> => {
      const {height} = await boxOf(sortBy);
      await wheel.away(page, {
        points: () => littlePage.hover({position: {x: 4, y: 4}}),
        stillToScroll: async () => await sortByDownTheLittlePage() + height + edgeGapPixels
      });
    },
    wheelsSortByBackIntoTheLittlePage: async (): Promise<void> => {
      await wheel.away(page, {
        points: () => littlePage.hover({position: {x: 4, y: 4}}),
        stillToScroll: async () => await sortByDownTheLittlePage() - edgeGapPixels
      });
    },
    wheelsSortByUnderTheSiteBars: async (): Promise<void> => {
      await wheelsSortByBeside(bars.edge, edgeGapPixels);
    },
    wheelsSortByUnderTheBarsAbove: async (): Promise<void> => {
      await sortBy.scrollIntoViewIfNeeded();
      await wheelsSortByBeside(bars.edgeAbove, edgeGapPixels);
    },
    resizesTheWindowTo: async (size: {readonly width: number; readonly height: number}): Promise<void> => {
      await page.setViewportSize(size);
      await paintWait.twoFrames(page);
    },
    opensWithAStripOfSortByBesideTheBars: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await sortBy.scrollIntoViewIfNeeded();
      const {side} = await wheelsSortByBeside(bars.edge, -buttonStripHeightPixels);
      const {x, y, width, height} = await boxOf(sortBy);
      await page.mouse.click(
        x + width / 2, side === 'top' ? y + height - stripPressDepthPixels : y + stripPressDepthPixels
      );
      await list.waitFor();
      await paintWait.twoFrames(page);
    },
    list,
    wheelsDownTheLittlePage: async (by: number): Promise<void> => {
      const from = await sortByDownTheLittlePage();
      await wheel.away(page, {
        points: () => littlePage.hover({position: {x: 4, y: 4}}),
        stillToScroll: async () => await sortByDownTheLittlePage() - (from - by)
      });
    },
    listTopOffItsButton: async (): Promise<number> => {
      const [button, shown] = [await boxOf(sortBy), await boxOf(list)];
      return Math.round(Math.abs(shown.y - (button.y + button.height)));
    },
    listBottomOffItsButton: async (): Promise<number> => {
      const [button, shown] = [await boxOf(sortBy), await boxOf(list)];
      return Math.round(Math.abs(button.y - (shown.y + shown.height)));
    },
    placeInTheWindow: () => browserWindow.placeOf(page, list)
  };
};

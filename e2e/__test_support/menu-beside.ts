import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';
import {siteFrame} from './site';
import type {BarsEdge} from './siteBars';
import {siteBars} from './siteBars';
import {scrolling} from './scrolling';
import {wheel} from './wheel';

const aFewPixels = 8;
const aStripOfTheButton = 10;
const aPressInsideTheStrip = 5;

export type MenuStep = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

export const menuBeside = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu, beside its button', exact: true});
  const steps = pillSwitch(page, 'Build the menu');
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const bars = siteBars(page);
  const wheelsSortByBeside = async (barsEdge: () => Promise<BarsEdge>, past: number): Promise<BarsEdge> => {
    await wheel.away(page, {
      points: () => inTheWindow.pointsBesideWhatItHolds(page, exhibit),
      stillToScroll: async () => {
        const [button, edge] = await Promise.all([boxOf(sortBy), barsEdge()]);
        return edge.side === 'bottom' ? button.y - (edge.at + past) : button.y + button.height - (edge.at - past);
      }
    });
    return barsEdge();
  };
  const bottomOfTheView = async (): Promise<number> => {
    const edge = await bars.edge();
    return edge.side === 'bottom' ? edge.at : inTheWindow.heightOf(page);
  };
  const bringSortByTo = async (aboveTheBottom: number, bottom: () => Promise<number>): Promise<void> => {
    await sortBy.scrollIntoViewIfNeeded();
    await wheel.away(page, {
      points: () => inTheWindow.pointsBesideWhatItHolds(page, exhibit),
      stillToScroll: async () => {
        const [{y, height}, at] = await Promise.all([boxOf(sortBy), bottom()]);
        return y + height - (at - aboveTheBottom);
      }
    });
  };
  const bottomOfTheWindow = async (): Promise<number> => inTheWindow.heightOf(page);
  const sortByDownTheLittlePage = async (): Promise<number> => {
    const [button, holder] = await Promise.all([boxOf(sortBy), boxOf(littlePage)]);
    return button.y - holder.y;
  };
  return {
    stepsTo: (step: MenuStep): Promise<void> => steps.choose(step),
    stepsByKeyFrom: async (step: MenuStep, key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
      await steps.pill(step).focus();
      await page.keyboard.press(key);
    },
    open: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await sortBy.click();
      await list.waitFor();
    },
    openNearTheBottomOfTheWindow: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await bringSortByTo(40, bottomOfTheWindow);
      await sortBy.click();
      await list.waitFor();
    },
    openNearTheBottomOfTheView: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await bringSortByTo(aFewPixels, bottomOfTheView);
      // Playwright's click in Firefox first scrolls a button that sits inside the root's scroll-padding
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
        stillToScroll: async () => await sortByDownTheLittlePage() + height + aFewPixels
      });
    },
    wheelsSortByBackIntoTheLittlePage: async (): Promise<void> => {
      await wheel.away(page, {
        points: () => littlePage.hover({position: {x: 4, y: 4}}),
        stillToScroll: async () => await sortByDownTheLittlePage() - aFewPixels
      });
    },
    wheelsSortByUnderTheSiteBars: async (): Promise<void> => {
      await wheelsSortByBeside(bars.edge, aFewPixels);
    },
    wheelsSortByUnderTheBarsAbove: async (): Promise<void> => {
      await sortBy.scrollIntoViewIfNeeded();
      await wheelsSortByBeside(bars.edgeAbove, aFewPixels);
    },
    resizesTheWindowTo: async (size: {readonly width: number; readonly height: number}): Promise<void> => {
      await page.setViewportSize(size);
      await scrolling.twoFramesLater(page);
    },
    opensWithAStripOfSortByBesideTheBars: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await sortBy.scrollIntoViewIfNeeded();
      const {side} = await wheelsSortByBeside(bars.edge, -aStripOfTheButton);
      const {x, y, width, height} = await boxOf(sortBy);
      await page.mouse.click(x + width / 2, side === 'top' ? y + height - aPressInsideTheStrip : y + aPressInsideTheStrip);
      await list.waitFor();
      await scrolling.twoFramesLater(page);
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
    placeInTheWindow: () => inTheWindow.placeOf(page, list)
  };
};

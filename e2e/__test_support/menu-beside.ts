import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';

export type MenuStep = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

export const menuBeside = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu, beside its button', exact: true});
  const steps = pillSwitch(page, 'Build the menu');
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const bringSortByTo = async (aboveTheBottom: number): Promise<void> => {
    const gap = await sortBy.evaluate((button, wanted) => {
      const windowBottom = document.documentElement.clientHeight;
      window.scrollBy(0, button.getBoundingClientRect().bottom - (windowBottom - wanted));
      return Math.round(windowBottom - button.getBoundingClientRect().bottom);
    }, aboveTheBottom);
    if (Math.abs(gap - aboveTheBottom) > 1) {
      throw new Error(`The page can't scroll Sort by to ${aboveTheBottom}px above the bottom of the window: it stops ${gap}px above it.`);
    }
  };
  return {
    stepsTo: (step: MenuStep): Promise<void> => steps.choose(step),
    open: async (): Promise<void> => {
      await littlePage.evaluate(shown => shown.scrollIntoView({block: 'center'}));
      await sortBy.click();
      await list.waitFor();
    },
    openNearTheBottomOfTheWindow: async (): Promise<void> => {
      await bringSortByTo(40);
      await sortBy.click();
      await list.waitFor();
    },
    openWithRoomBelow: async (): Promise<void> => {
      await bringSortByTo(300);
      await sortBy.click();
      await list.waitFor();
    },
    scrollTheLittlePage: (by: number): Promise<void> =>
      littlePage.evaluate((shown, down) => shown.scrollBy(0, down), by),
    listTopOffItsButton: async (): Promise<number> => {
      const [button, shown] = [await boxOf(sortBy), await boxOf(list)];
      return Math.round(Math.abs(shown.y - (button.y + button.height)));
    },
    listBottomOffItsButton: async (): Promise<number> => {
      const [button, shown] = [await boxOf(sortBy), await boxOf(list)];
      return Math.round(Math.abs(button.y - (shown.y + shown.height)));
    },
    centeredInTheWindow: (): Promise<boolean> => inTheWindow.centered(list)
  };
};

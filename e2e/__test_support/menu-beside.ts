import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';
import {wheelsAway} from './scrolling';

export type MenuStep = '1 · A popover' | '2 · Anchor it' | '3 · A second placement';

export const menuBeside = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu, beside its button', exact: true});
  const steps = pillSwitch(page, 'Build the menu');
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const bringSortByTo = async (aboveTheBottom: number): Promise<void> => {
    await wheelsAway(page, {
      points: () => inTheWindow.pointsBesideWhatItHolds(page, exhibit),
      stillToScroll: async () => {
        const {y, height} = await boxOf(sortBy);
        return y + height - (inTheWindow.heightOf(page) - aboveTheBottom);
      }
    });
  };
  const sortByDownTheLittlePage = async (): Promise<number> => {
    const [button, holder] = await Promise.all([boxOf(sortBy), boxOf(littlePage)]);
    return button.y - holder.y;
  };
  return {
    stepsTo: (step: MenuStep): Promise<void> => steps.choose(step),
    open: async (): Promise<void> => {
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
    wheelsDownTheLittlePage: async (by: number): Promise<void> => {
      const from = await sortByDownTheLittlePage();
      await wheelsAway(page, {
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

import type {Locator, Page} from '@playwright/test';
import {pillSwitch} from './pills';

export type MenuStep = '1 · A popover' | '2 · Anchor it';

type Box = {top: number; bottom: number; left: number; right: number};

const boxOf = (shown: Locator): Promise<Box> => shown.evaluate(element => {
  const {top, bottom, left, right} = element.getBoundingClientRect();
  return {top, bottom, left, right};
});

export const menuBeside = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu, beside its button', exact: true});
  const steps = pillSwitch(page, 'Build the menu');
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  return {
    stepsTo: (step: MenuStep): Promise<void> => steps.choose(step),
    open: async (): Promise<void> => {
      await littlePage.evaluate(shown => shown.scrollIntoView({block: 'center'}));
      await sortBy.click();
      await list.waitFor();
    },
    scrollTheLittlePage: (by: number): Promise<void> =>
      littlePage.evaluate((shown, down) => shown.scrollBy(0, down), by),
    sortByInTheLittleWindow: async (): Promise<boolean> => {
      const [view, button] = [await boxOf(littlePage), await boxOf(sortBy)];
      return button.top >= view.top && button.bottom <= view.bottom;
    },
    listTopOffItsButton: async (): Promise<number> => {
      const [button, shown] = [await boxOf(sortBy), await boxOf(list)];
      return Math.round(Math.abs(shown.top - button.bottom));
    },
    listCenterOffTheWindow: (): Promise<number> => list.evaluate(shown => {
      const {left, right, top, bottom} = shown.getBoundingClientRect();
      const {clientWidth, clientHeight} = document.documentElement;
      const offCenter = (low: number, high: number, length: number): number => Math.abs((low + high) / 2 - length / 2);
      return Math.round(Math.max(offCenter(left, right, clientWidth), offCenter(top, bottom, clientHeight)));
    })
  };
};

import type {Locator, Page} from '@playwright/test';
import {inTheWindow} from './in-the-window';

export const bannerWindowsEdge = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The banner, at the window’s edge', exact: true});
  const save = exhibit.getByRole('button', {name: 'Save', exact: true});
  const banner = exhibit.getByRole('paragraph').filter({hasText: /^Saved\./});
  const sides = exhibit.getByRole('group', {name: 'It comes from the', exact: true}).getByRole('button');
  const places = exhibit.getByRole('group', {name: 'It lands', exact: true});
  const dismissOf = (words: string): Locator => exhibit.getByRole('button', {name: `dismiss ${words}`, exact: true});
  const directions = exhibit.getByRole('group', {name: 'A new banner goes', exact: true});
  const news = exhibit.getByRole('paragraph').filter({hasText: /^(Saved|Copied|Sent|Synced)\./});
  return {
    sides,
    side: (named: string): Locator => sides.getByText(named, {exact: true}),
    banner,
    closedBanner: exhibit.getByRole('paragraph', {includeHidden: true}).filter({hasText: /^Saved\./}),
    news,
    lists: exhibit.getByRole('list'),
    eachBelowTheOneBefore: (): Promise<boolean> => news.evaluateAll(shown => shown.every((item, index) =>
      index === 0 || item.getBoundingClientRect().top >= shown[index - 1].getBoundingClientRect().bottom)),
    eachRightOfTheOneBefore: (): Promise<boolean> => news.evaluateAll(shown => shown.every((item, index) =>
      index === 0 || item.getBoundingClientRect().left >= shown[index - 1].getBoundingClientRect().right)),
    goes: (named: string): Promise<void> => directions.getByRole('button', {name: named, exact: true}).click(),
    dismissesThe: (words: string): Promise<void> => dismissOf(words).click(),
    save,
    dismissOf,
    dismissesByKeyboardThe: async (words: string): Promise<void> => {
      await dismissOf(words).focus();
      await page.keyboard.press('Enter');
    },
    tabsOnFromSave: async (): Promise<void> => {
      await save.focus();
      await page.keyboard.press('Tab');
    },
    whatItDid: exhibit.getByRole('status', {name: 'what the banner did', exact: true}),
    saves: async (): Promise<void> => {
      await exhibit.scrollIntoViewIfNeeded();
      await save.click();
    },
    pressesTheLittlePage: (): Promise<void> =>
      exhibit.getByRole('region', {name: 'The banner’s little page', exact: true}).click({position: {x: 4, y: 4}}),
    aPressBetweenTheFirstTwoBannersLandsOnTheWindowsBar: async (): Promise<boolean> => {
      const bar = exhibit.getByRole('paragraph').filter({hasText: /^The window ·/});
      const gap = await news.evaluateAll(([first, second]) => {
        const [above, below] = [first.getBoundingClientRect(), second.getBoundingClientRect()];
        return {
          left: Math.max(above.left, below.left),
          right: Math.min(above.right, below.right),
          y: (above.bottom + below.top) / 2
        };
      });
      return bar.evaluate((shown, {left, right, y}) => {
        const {top, bottom, left: barLeft, right: barRight} = shown.getBoundingClientRect();
        window.scrollBy({top: (top + bottom) / 2 - y, behavior: 'instant'});
        const x = (Math.max(left, barLeft) + Math.min(right, barRight)) / 2;
        return document.elementFromPoint(x, y) === shown;
      }, gap);
    },
    dismisses: (): Promise<void> => dismissOf('Saved.').click(),
    landsAt: (named: string): Promise<void> => places.getByRole('button', {name: named, exact: true}).click(),
    atTheBottomRight: (): Promise<boolean> => inTheWindow.atTheBottomRight(banner),
    centeredInTheWindow: (): Promise<boolean> => inTheWindow.centered(banner)
  };
};

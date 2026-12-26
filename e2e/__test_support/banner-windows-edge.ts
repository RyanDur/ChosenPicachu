import type {Locator, Page} from '@playwright/test';
import {boxOf, type Box} from './box';
import {drawingReads} from './drawing-reads';
import {inTheWindow} from './in-the-window';
import {wheelsAway, wheelsTheDocumentDown} from './scrolling';

const boxesOf = async (shown: Locator): Promise<Box[]> => Promise.all((await shown.all()).map(item => boxOf(item)));

export const bannerWindowsEdge = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The banner, at the window’s edge', exact: true});
  const save = exhibit.getByRole('button', {name: 'Save', exact: true});
  const banner = exhibit.getByRole('paragraph').filter({hasText: /^Saved\./});
  const sides = exhibit.getByRole('group', {name: 'It comes from the', exact: true}).getByRole('button');
  const places = exhibit.getByRole('group', {name: 'It lands', exact: true});
  const dismissOf = (words: string): Locator => exhibit.getByRole('button', {name: `dismiss ${words}`, exact: true});
  const directions = exhibit.getByRole('group', {name: 'A new banner goes', exact: true});
  const toTheRight = directions.getByRole('button', {name: 'to the right', exact: true});
  const news = exhibit.getByRole('paragraph').filter({hasText: /^(Saved|Copied|Sent|Synced)\./});
  return {
    sides,
    side: (named: string): Locator => sides.getByText(named, {exact: true}),
    banner,
    closedBanner: exhibit.getByRole('paragraph', {includeHidden: true}).filter({hasText: /^Saved\./}),
    news,
    toTheRight,
    lists: exhibit.getByRole('list'),
    eachBelowTheOneBefore: async (): Promise<boolean> => {
      const shown = await boxesOf(news);
      return shown.length > 1 && shown.slice(1).every(({y}, index) => y >= shown[index].y + shown[index].height);
    },
    eachRightOfTheOneBefore: async (): Promise<boolean> => {
      const shown = await boxesOf(news);
      return shown.length > 1 && shown.slice(1).every(({x}, index) => x >= shown[index].x + shown[index].width);
    },
    goes: (named: string): Promise<void> => directions.getByRole('button', {name: named, exact: true}).click(),
    dismissesThe: (words: string): Promise<void> => dismissOf(words).click(),
    save,
    dismissOf,
    dismissesByKeyboardThe: async (words: string): Promise<void> => {
      await dismissOf(words).focus();
      await page.keyboard.press('Enter');
    },
    wheelsSaveOutOfView: async (): Promise<void> => {
      await inTheWindow.pointsBesideWhatItHolds(page, exhibit);
      await wheelsTheDocumentDown(page, 500);
      await inTheWindow.pointsBesideWhatItHolds(page, exhibit);
      await wheelsTheDocumentDown(page, 500);
      await inTheWindow.pointsBesideWhatItHolds(page, exhibit);
      await wheelsTheDocumentDown(page, 500);
    },
    savesByKeyboard: async (): Promise<void> => {
      await save.focus();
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
    pressesToTheRightThroughTheGapBetweenTheFirstTwoBanners: async (): Promise<void> => {
      await news.nth(1).waitFor();
      const [first, second] = await boxesOf(news);
      const gap = {
        x: Math.max(first.x, second.x),
        y: first.y + first.height,
        width: Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x),
        height: second.y - (first.y + first.height)
      };
      const middleOfTheGap = gap.y + gap.height / 2;
      await wheelsAway(page, {
        points: () => inTheWindow.pointsBesideWhatItHolds(page, exhibit),
        stillToScroll: async () => {
          const {y, height} = await boxOf(toTheRight);
          return y + height / 2 - middleOfTheGap;
        }
      });
      const {x, y} = drawingReads.middleOfTheOverlap([gap, await boxOf(toTheRight)]);
      await page.mouse.click(x, y);
    },
    dismisses: (): Promise<void> => dismissOf('Saved.').click(),
    landsAt: (named: string): Promise<void> => places.getByRole('button', {name: named, exact: true}).click(),
    placeInTheWindow: () => inTheWindow.placeOf(page, banner)
  };
};

import type {Locator, Page} from '@playwright/test';
import {inTheWindow} from './in-the-window';

export const bannerWindowsEdge = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The banner, at the window’s edge', exact: true});
  const save = exhibit.getByRole('button', {name: 'Save', exact: true});
  const banner = exhibit.getByRole('paragraph').filter({hasText: /^Saved\./});
  const sides = exhibit.getByRole('group', {name: 'It comes from the', exact: true}).getByRole('button');
  const places = exhibit.getByRole('group', {name: 'It lands', exact: true});
  const dismiss = exhibit.getByRole('button', {name: 'dismiss Saved.', exact: true});
  const directions = exhibit.getByRole('group', {name: 'A new banner goes', exact: true});
  return {
    sides,
    side: (named: string): Locator => sides.getByText(named, {exact: true}),
    banner,
    closedBanner: exhibit.getByRole('paragraph', {includeHidden: true}).filter({hasText: /^Saved\./}),
    news: exhibit.getByRole('paragraph').filter({hasText: /^(Saved|Copied|Sent|Synced)\./}),
    newsSaying: (words: string): Locator => exhibit.getByRole('paragraph').filter({hasText: words}),
    goes: (named: string): Promise<void> => directions.getByRole('button', {name: named, exact: true}).click(),
    dismissesThe: (words: string): Promise<void> =>
      exhibit.getByRole('button', {name: `dismiss ${words}`, exact: true}).click(),
    settles: async (): Promise<void> => {
      await exhibit.evaluate(element =>
        Promise.allSettled(element.getAnimations({subtree: true}).map(motion => motion.finished)));
    },
    whatItDid: exhibit.getByRole('status', {name: 'what the banner did', exact: true}),
    saves: async (): Promise<void> => {
      await exhibit.scrollIntoViewIfNeeded();
      await save.click();
    },
    pressesTheLittlePage: (): Promise<void> =>
      exhibit.getByRole('region', {name: 'The banner’s little page', exact: true}).click({position: {x: 4, y: 4}}),
    dismisses: (): Promise<void> => dismiss.click(),
    landsAt: (named: string): Promise<void> => places.getByRole('button', {name: named, exact: true}).click(),
    atTheBottomRight: (): Promise<boolean> => inTheWindow.atTheBottomRight(banner),
    centeredInTheWindow: (): Promise<boolean> => inTheWindow.centered(banner)
  };
};

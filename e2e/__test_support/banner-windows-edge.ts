import type {Page} from '@playwright/test';
import {inTheWindow} from './in-the-window';

export const bannerWindowsEdge = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The banner, at the window’s edge', exact: true});
  const save = exhibit.getByRole('button', {name: 'Save', exact: true});
  const banner = exhibit.getByRole('paragraph').filter({hasText: /^Saved\./});
  const dismiss = exhibit.getByRole('button', {name: 'dismiss Saved.', exact: true});
  return {
    sides: exhibit.getByRole('group', {name: 'It comes from the', exact: true}).getByRole('button'),
    banner,
    whatItDid: exhibit.getByRole('status', {name: 'what the banner did', exact: true}),
    saves: async (): Promise<void> => {
      await exhibit.scrollIntoViewIfNeeded();
      await save.click();
    },
    pressesTheLittlePage: (): Promise<void> =>
      exhibit.getByRole('region', {name: 'The banner’s little page', exact: true}).click({position: {x: 4, y: 4}}),
    dismisses: (): Promise<void> => dismiss.click(),
    centeredInTheWindow: (): Promise<boolean> => inTheWindow.centered(banner)
  };
};

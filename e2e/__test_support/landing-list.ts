import {expect, type Locator, type Page} from '@playwright/test';
import {boxOf} from './box';
import {pointerCarry} from './pointer-carry';
import {siteFrame} from './site';

type HeldOver = {
  readonly letGo: () => Promise<void>;
};

type ExhibitName = 'The list that takes a drop' | 'The drop that moves an item';

export const landingList = (page: Page, name: ExhibitName) => {
  const exhibit = page.getByRole('region', {name});
  const theWindow = exhibit.getByRole('figure', {name: /^The window/});
  const items = theWindow.getByRole('listitem');
  const itemNamed = (name: string): Locator => items.filter({hasText: new RegExp(`^${name}$`)});
  const eventsSent = theWindow.getByRole('paragraph').filter({hasText: /^Events the browser sent/});
  const middleOf = async (item: Locator): Promise<{x: number; y: number}> => {
    const box = await boxOf(item, 'the item never stood');
    return {x: box.x + box.width / 2, y: box.y + box.height / 2};
  };

  return {
    eventsSent,
    items,
    holdOver: async (item: string, onto: string): Promise<HeldOver> => {
      // the pre-render draws the window for the default choice, and hydration redraws it for the address's choice
      await siteFrame(page).hydrated();
      await theWindow.scrollIntoViewIfNeeded();
      const from = await middleOf(itemNamed(item));
      const to = await middleOf(itemNamed(onto));
      await pointerCarry(page, from, to);
      await expect(eventsSent).toContainText(`dragover on ${onto}`);
      return {letGo: (): Promise<void> => page.mouse.up()};
    }
  };
};

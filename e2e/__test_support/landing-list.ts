import {expect, type Locator, type Page} from '@playwright/test';
import {not} from '@ryandur/sand';
import {boxOf} from './box';
import {pointerCarry} from './pointer-carry';
import {siteFrame} from './site';
import {nudgeUntilADragoverIsHeard} from './dragover-heard';
import {carryUntilTheOrderChanges} from './carryUntilTheOrderChanges';
import {stepUntilTheOrderChanges} from './stepUntilTheOrderChanges';
import type {Point} from './point';

type HeldOver = {
  readonly carryOnTo: (item: string) => Promise<void>;
  readonly carryBack: () => Promise<void>;
  readonly letGoBesideTheItems: () => Promise<void>;
  readonly letGo: () => Promise<void>;
};

type ExhibitName =
  | 'The list that takes a drop'
  | 'The drop that moves an item'
  | 'The list that makes room'
  | 'The item we lifted'
  | 'The neighbor that slides';

export const landingList = (page: Page, name: ExhibitName) => {
  const exhibit = page.getByRole('region', {name});
  const theWindow = exhibit.getByRole('figure', {name: /^The window/});
  const items = theWindow.getByRole('listitem');
  const itemNamed = (name: string): Locator => items.filter({hasText: new RegExp(`^${name}$`)});
  const eventsSent = theWindow.getByRole('paragraph').filter({hasText: /^Events the browser sent/});
  const middleOf = async (item: Locator): Promise<Point> => {
    const box = await boxOf(item, 'the item never stood');
    return {x: box.x + box.width / 2, y: box.y + box.height / 2};
  };

  const holdAcross = async (item: string, onto: string): Promise<HeldOver> => {
    // the pre-render draws the window for the default choice, and hydration redraws it for the address's choice
    await siteFrame(page).hydrated();
    await theWindow.scrollIntoViewIfNeeded();
    const from = await middleOf(itemNamed(item));
    const to = await middleOf(itemNamed(onto));
    await pointerCarry(page, from, to);
    let pointer = to;
    return {
      carryOnTo: async (next: string): Promise<void> => {
        const middle = await middleOf(itemNamed(next));
        await page.mouse.move(middle.x, middle.y, {steps: 12});
        pointer = middle;
      },
      carryBack: async (): Promise<void> => {
        const {orderChanged, orderBefore, stoppedAt} =
          await stepUntilTheOrderChanges(page, pointer, from, () => items.allInnerTexts());
        pointer = stoppedAt;
        if (not(orderChanged)) throw new Error(`the carry back never traded: still ${orderBefore}`);
      },
      letGoBesideTheItems: async (): Promise<void> => {
        const theList = theWindow.getByRole('list');
        const list = await boxOf(theList, 'the list never stood');
        const last = await boxOf(items.last(), 'the last item never stood');
        const inThePadding = {x: (last.x + last.width + list.x + list.width) / 2, y: last.y + last.height / 2};
        await page.mouse.move(inThePadding.x, inThePadding.y, {steps: 12});
        await nudgeUntilADragoverIsHeard(page, theList, 'at itself',
          [1, 0, 1, 0, 1, 0, 1, 0].map(nudge => ({x: inThePadding.x, y: inThePadding.y + nudge})));
        await page.mouse.up();
      },
      letGo: (): Promise<void> => page.mouse.up()
    };
  };

  return {
    letGoTheMomentItCrosses: async (item: string, onto: string): Promise<void> => {
      await siteFrame(page).hydrated();
      await theWindow.scrollIntoViewIfNeeded();
      const from = await middleOf(itemNamed(item));
      await carryUntilTheOrderChanges(page, from, await middleOf(itemNamed(onto)), () => items.allInnerTexts());
      await page.mouse.up();
    },
    eventsSent,
    payload: exhibit.getByRole('status', {name: 'The payload during the drag:'}),
    items,
    holdAcross,
    holdOver: async (item: string, onto: string): Promise<HeldOver> => {
      const held = await holdAcross(item, onto);
      await expect(eventsSent).toContainText(`dragover on ${onto}`);
      return held;
    }
  };
};

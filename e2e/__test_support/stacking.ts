import type {Locator, Page} from '@playwright/test';
import {not} from '@ryandur/sand';
import {drawingReads} from './drawing-reads';
import {pileCards, type Card} from './pileCards';
import {siteFrame} from './site';

export const stackingPile = (page: Page) => {
  const pile = page.getByRole('region', {name: 'The pile', exact: true});
  const raisedGroup = pile.getByRole('group', {name: 'card raised', exact: true});
  const expander = pile.getByRole('button', {name: 'Expand'});
  const drawn = (card: Card): Locator => pile.getByRole('listitem').filter({hasText: card});
  return {
    expander,
    collapser: pile.getByRole('button', {name: 'Collapse'}),
    isOnTop: (card: Card) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn(card), pileCards.map(drawn)),
    takesAPress: (card: Card) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereAllMeet(drawn(card), [drawn(card)]),
    noTwoCardsMeet: async (): Promise<boolean> => {
      const boxes = await drawingReads.boxesOnceAllDrawn(pileCards.map(drawn));
      return boxes.length > 0
        && boxes.every((box, at) => boxes.slice(at + 1).every(other => not(drawingReads.meet([box, other]))));
    },
    raise: async (card: Card): Promise<void> => {
      await siteFrame(page).hydrated();
      await raisedGroup.getByText(card, {exact: true}).click();
    },
    expand: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await expander.click();
    },
    collapse: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await pile.getByRole('button', {name: 'Collapse'}).click();
    }
  };
};

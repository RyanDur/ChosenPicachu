import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';
import {siteFrame} from './site';

export type OpenedWith = 'command="show-modal"' | 'show()';

export type ClosedBy = 'Escape' | 'Cancel' | 'Delete';

export const dialogExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The question that holds the page', exact: true});
  const openedWith = pillSwitch(page, 'Open the dialog with');
  const chosenPill = (way: OpenedWith) => page.getByRole('group', {name: 'Open the dialog with', exact: true})
    .getByRole('radio', {name: way, exact: true, checked: true, includeHidden: true});
  const showsTheWay = (way: OpenedWith): Promise<void> => chosenPill(way).waitFor({state: 'attached'});
  const deleteCard = exhibit.getByRole('button', {name: 'Delete card', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const dialog = page.getByRole('dialog', {name: 'Delete this card?', exact: true});
  const cardTwo = exhibit.getByText('Card two', {exact: true});
  const openTheDialogFromTheHTML = async (): Promise<void> => {
    await deleteCard.focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
  };
  return {
    deleteCard,
    dialog,
    cancel: dialog.getByRole('button', {name: 'Cancel', exact: true}),
    confirm: dialog.getByRole('button', {name: 'Delete', exact: true}),
    open: littlePage.getByRole('button', {name: 'Open', exact: true}),
    openWith: async (way: OpenedWith): Promise<void> => {
      await openedWith.choose(way);
      await showsTheWay(way);
    },
    showsTheWay,
    tabFromTheLittlePage: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await littlePage.focus();
      await page.keyboard.press('Tab');
    },
    openTheDialog: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await openTheDialogFromTheHTML();
    },
    openTheDialogFromTheHTML,
    closeBy: async (way: ClosedBy): Promise<void> => way === 'Escape'
      ? page.keyboard.press('Escape')
      : dialog.getByRole('button', {name: way, exact: true}).press('Enter'),
    placeInTheWindow: () => inTheWindow.placeOf(page, dialog),
    underItsButtonOverCardTwo: async (): Promise<boolean> => {
      const [button, shown, two] = [await boxOf(deleteCard), await boxOf(dialog), await boxOf(cardTwo)];
      const overlapsCardTwo = shown.y + shown.height > two.y && shown.y < two.y + two.height;
      return shown.y >= button.y + button.height && overlapsCardTwo;
    }
  };
};

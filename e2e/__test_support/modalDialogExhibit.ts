import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {browserWindow} from './browserWindow';
import {pillSwitch} from './pillSwitch';
import {siteFrame} from './siteFrame';

export type OpenedWith = 'show-modal' | 'show()';

export type ClosedBy = 'Escape' | 'Cancel' | 'Delete';

export const modalDialogExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The question that holds the page', exact: true});
  const openedWith = pillSwitch(page, 'Open the dialog with');
  const chosenPill = (way: OpenedWith) => page.getByRole('group', {name: 'Open the dialog with', exact: true})
    .getByRole('radio', {name: way, exact: true, checked: true});
  const showsTheWay = (way: OpenedWith): Promise<void> => chosenPill(way).waitFor({state: 'attached'});
  const deleteCard = exhibit.getByRole('button', {name: 'Delete card', exact: true});
  const littlePage = exhibit.getByRole('region', {name: 'The little page', exact: true});
  const dialog = page.getByRole('dialog', {name: 'Delete this card?', exact: true});
  const cardTwosWords = exhibit.getByText('Card two', {exact: true});
  const open = littlePage.getByRole('button', {name: 'Open', exact: true});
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
    open,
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
    placeInTheWindow: () => browserWindow.placeOf(page, dialog),
    underItsButtonOverCardTwo: async (): Promise<boolean> => {
      const [button, shown, words, cardTwosEnd] = [
        await boxOf(deleteCard), await boxOf(dialog), await boxOf(cardTwosWords), await boxOf(open)
      ];
      const overlapsDown = shown.y + shown.height > words.y && shown.y < words.y + words.height;
      const overlapsAcross = shown.x + shown.width > words.x && shown.x < cardTwosEnd.x + cardTwosEnd.width;
      return shown.y >= button.y + button.height && overlapsDown && overlapsAcross;
    }
  };
};

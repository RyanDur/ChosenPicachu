import type {Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {boxOf} from './box';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';

export type Place = 'left alone' | 'top corner' | 'bottom middle' | 'bottom corner';

export const popoverExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu in the top layer', exact: true});
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
  const cardOne = exhibit.getByText('Card one', {exact: true});
  const places = pillSwitch(page, 'Place the list');
  return {
    sortBy,
    list,
    littlePage: exhibit.getByRole('region', {name: 'The little page', exact: true}),
    newest: list.getByRole('button', {name: 'Newest', exact: true}),
    oldest: list.getByRole('button', {name: 'Oldest', exact: true}),
    open: exhibit.getByRole('button', {name: 'Open', exact: true}),
    nineThousand: exhibit.getByRole('checkbox', {name: /Give card one z-index: 9999\.$/}),
    nineThousandWords: exhibit.getByText(/^Curious whether a z-index changes any of this\?/),
    cutsTheWindowSoCardOneIsInItsMiddle: async (): Promise<void> => {
      await cardOne.scrollIntoViewIfNeeded();
      const {y, height} = await boxOf(cardOne);
      const {width} = maybe(page.viewportSize()).orElse({width: 0, height: 0});
      await page.setViewportSize({width, height: Math.round(2 * y + height)});
    },
    listIsLevelWithCardOne: async (): Promise<boolean> => {
      const [shown, card] = [await boxOf(list), await boxOf(cardOne)];
      return shown.y < card.y + card.height && card.y < shown.y + shown.height;
    },
    placeInTheWindow: () => inTheWindow.placeOf(page, list),
    placeTheList: async (place: Place): Promise<void> => {
      await places.choose(place);
      await places.pill(place).and(page.getByRole('radio', {checked: true, includeHidden: true}))
        .waitFor({state: 'attached'});
    },
    placePill: (place: Place) => places.pill(place)
  };
};

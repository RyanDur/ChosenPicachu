import type {Page} from '@playwright/test';
import {inTheWindow} from './in-the-window';
import {pillSwitch} from './pills';

export type Place = 'left alone' | 'top corner' | 'bottom middle' | 'bottom corner';

type FromTheWindow = {top: number; right: number; bottom: number; left: number; offCenter: number};

export const popoverExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'The menu in the top layer', exact: true});
  const sortBy = exhibit.getByRole('button', {name: 'Sort by', exact: true});
  const list = exhibit.getByRole('list', {name: 'Sort by', exact: true});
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
    cardOneUnderTheMiddle: (): Promise<void> => exhibit.getByText('Card one', {exact: true}).evaluate(card => {
      const {top, height} = card.getBoundingClientRect();
      window.scrollBy(0, top + height / 2 - document.documentElement.clientHeight / 2);
    }),
    centeredInTheWindow: (): Promise<boolean> => inTheWindow.centered(list),
    placeTheList: async (place: Place): Promise<void> => {
      await places.choose(place);
      await places.pill(place).and(page.getByRole('radio', {checked: true, includeHidden: true}))
        .waitFor({state: 'attached'});
    },
    placePill: (place: Place) => places.pill(place),
    fromTheWindow: (): Promise<FromTheWindow> => list.evaluate(element => {
      const {left, right, top, bottom} = element.getBoundingClientRect();
      const {clientWidth, clientHeight} = document.documentElement;
      return {
        top: Math.round(top), right: Math.round(clientWidth - right), bottom: Math.round(clientHeight - bottom),
        left: Math.round(left), offCenter: Math.round(Math.abs((left + right) / 2 - clientWidth / 2))
      };
    })
  };
};

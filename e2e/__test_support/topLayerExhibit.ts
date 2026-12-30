import type {Page} from '@playwright/test';
import {boxOf} from './box';
import {browserWindow} from './browserWindow';
import {pillSwitch} from './pillSwitch';
import {wheel} from './wheel';

export type Place = 'left alone' | 'top corner' | 'bottom middle' | 'bottom corner';

export const topLayerExhibit = (page: Page) => {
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
    bringsCardOneToTheMiddleOfTheWindow: (): Promise<void> => wheel.away(page, {
      points: () => browserWindow.pointsInsideTheEdgeOf(page, exhibit),
      stillToScroll: async () => {
        const {y, height} = await boxOf(cardOne);
        return y + height / 2 - browserWindow.heightOf(page) / 2;
      }
    }),
    listIsLevelWithCardOne: async (): Promise<boolean> => {
      const [shown, card] = [await boxOf(list), await boxOf(cardOne)];
      return shown.y < card.y + card.height && card.y < shown.y + shown.height;
    },
    placeInTheWindow: () => browserWindow.placeOf(page, list),
    placeTheList: async (place: Place): Promise<void> => {
      await places.choose(place);
      await places.pill(place).and(page.getByRole('radio', {checked: true}))
        .waitFor({state: 'attached'});
    },
    placePill: (place: Place) => places.pill(place)
  };
};

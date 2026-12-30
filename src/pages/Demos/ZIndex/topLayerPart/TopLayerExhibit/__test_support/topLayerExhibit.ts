import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';
import {exhibitReads} from '../../../__test_support/exhibitReads';

type Place = 'left alone' | 'top corner' | 'bottom middle' | 'bottom corner';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The menu in the top layer'});

const raiseCardOne = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('checkbox', {name: /Give card one z-index: 9999\.$/});

const placePill = async (place: Place): Promise<HTMLElement> =>
  within(within(await exhibitRegion()).getByRole('group', {name: 'Place the list'})).getByRole('radio', {name: place});

export const topLayerExhibit = {
  find: exhibitRegion,
  raiseCardOne,
  togglesCardOne: async (): Promise<void> => userEvent.click(await raiseCardOne()),
  placePill,
  placesTheList: async (place: Place): Promise<void> => userEvent.click(await placePill(place)),
  whatTheListDid: async (): Promise<HTMLElement> => exhibitReads.whatTheListDid(await exhibitRegion()),
  comparedWith: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'Compared with:'}),
  whereWeMeetIt: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'Where we meet it:'}),
  paragraphOpening: async (opening: string): Promise<HTMLElement | undefined> =>
    within(await exhibitRegion()).getAllByRole('paragraph')
      .find(({textContent}) => (textContent ?? '').startsWith(opening)),
  markedWords: async (): Promise<string[]> =>
    exhibitSamples.markedWords(exhibitSamples.marksIn(exhibitSamples.css(await exhibitRegion())))
};

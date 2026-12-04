import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {exhibitSamples} from '@pages/Demos/__test_support';

type TheItems = 'refuse the drop' | 'accept the drop';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Where it may land'});

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The list that takes a drop'});

export const whereItMayLand = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
  exhibitIn: async (): Promise<HTMLElement | null> =>
    within(await thePart()).queryByRole('region', {name: 'The list that takes a drop'}),
  theItems: async (choice: TheItems): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
  chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
  verdict: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what letting go does'}),
  how: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'how the browser treats the drop'}),
  dropHandler: async (): Promise<HTMLElement | null> =>
    within(await theExhibit()).queryByRole('status', {name: 'The drop handler:'}),
  eventsSent: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('Events the browser sent'))[0],
  marksInTheScript: async (): Promise<HTMLElement[]> =>
    exhibitSamples.marksIn(exhibitSamples.script(await theExhibit())),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  follow: async (name: string): Promise<void> => userEvent.click(within(await theExhibit()).getByRole('link', {name})),
  foot: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('The list that takes a drop.'))[0]
};

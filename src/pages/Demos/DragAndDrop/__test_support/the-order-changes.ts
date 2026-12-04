import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {exhibitSamples} from '@pages/Demos/__test_support';

type TheDrop = 'is ignored' | 'moves the item';

type ResultLabel = 'When we can read it:' | 'From the keyboard:';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The order changes'});

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The drop that moves an item'});

export const theOrderChanges = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
  exhibitIn: async (): Promise<HTMLElement | null> =>
    within(await thePart()).queryByRole('region', {name: 'The drop that moves an item'}),
  theDrop: async (choice: TheDrop): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
  chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
  verdict: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what the drop does'}),
  how: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'how the list treats the drop'}),
  resultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
    within(await theExhibit()).queryByRole('status', {name: label}),
  eventsSent: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('Events the browser sent'))[0],
  marksInTheScript: async (): Promise<HTMLElement[]> =>
    exhibitSamples.marksIn(exhibitSamples.script(await theExhibit())),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  follow: async (name: string): Promise<void> => userEvent.click(within(await theExhibit()).getByRole('link', {name})),
  foot: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('The drop that moves an item.'))[0]
};

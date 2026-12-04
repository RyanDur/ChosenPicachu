import {computeAccessibleName} from 'dom-accessibility-api';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/Recipe/__test_support';

type KindOfItemIs = 'a plain item' | 'draggable';

type ResultLabel = 'What it costs:' | 'What stays the browser’s:';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A list item that drags'});

const theExhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The item that lifts'});

const theHtml = async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('figure')
  .filter(sample => (sample.textContent ?? '').startsWith('HTML'))[0];

export const listItemThatDrags = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^One attribute lets the browser /),
  partsIn: async (group: string): Promise<(string | null)[][]> =>
    within(await screen.findByRole('list', {name: group})).getAllByRole('link')
      .map(anchor => [computeAccessibleName(anchor), anchor.getAttribute('href')]),
  exhibitIn: async (): Promise<HTMLElement | null> =>
    within(await thePart()).queryByRole('region', {name: 'The item that lifts'}),
  items: async (): Promise<HTMLElement[]> =>
    within(within(await theExhibit()).getByRole('figure', {name: 'The window · press an item and pull'}))
      .getAllByRole('listitem'),
  eachItemIs: async (choice: KindOfItemIs): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
  chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
  introduction: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByText(/^An ordered list holds the items/),
  verdict: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what pressing and pulling does'}),
  how: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByText(/^(When the drag starts|A list item is not draggable)/),
  resultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
    within(await theExhibit()).queryByRole('status', {name: label}),
  marksInTheHtml: async (): Promise<HTMLElement[]> => within(await theHtml()).queryAllByRole('mark'),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  foot: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('The item that lifts.'))[0]
};

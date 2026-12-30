import {computeAccessibleName} from 'dom-accessibility-api';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {exhibitSamples, labeledLines} from '@pages/Demos/__test_support';

type ItemKindLabel = 'a plain item' | 'draggable';

type ResultLabel = 'What it costs:' | 'What stays the browser’s:' | 'On an iPhone:';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A list item that drags'});

const theExhibit = async (): Promise<HTMLElement> =>
  within(await thePart()).findByRole('region', {name: 'The item that lifts'});

export const draggableItemPart = {
  place: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^Drag sort · part \d+ of \d+$/),
  listed: async (group: string): Promise<string[]> =>
    within(await screen.findByRole('list', {name: group})).getAllByRole('link').map(anchor => computeAccessibleName(anchor)),
  open: async (group: string, name: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('list', {name: group})).getByRole('link', {name})),
  exhibit: theExhibit,
  eachIs: async (choice: ItemKindLabel): Promise<void> =>
    userEvent.click(within(await theExhibit()).getByRole('radio', {name: choice})),
  chosen: async (): Promise<HTMLElement> => within(await theExhibit()).getByRole('radio', {checked: true}),
  verdict: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'what pressing and pulling does'}),
  how: async (): Promise<HTMLElement> =>
    within(await theExhibit()).getByRole('status', {name: 'how the browser treats the item'}),
  resultLine: async (label: ResultLabel): Promise<HTMLElement | null> =>
    labeledLines.ifShown(await theExhibit(), label),
  marksInTheHtml: async (): Promise<HTMLElement[]> =>
    exhibitSamples.marksIn(exhibitSamples.html(await theExhibit())),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await theExhibit()),
  foot: async (): Promise<HTMLElement> => within(await theExhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('The item that lifts.'))[0]
};

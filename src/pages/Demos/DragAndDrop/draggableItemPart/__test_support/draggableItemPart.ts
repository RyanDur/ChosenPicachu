import {computeAccessibleName} from 'dom-accessibility-api';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {announcements} from '@__test_support/announcements';
import {listings} from '@pages/Demos/tutorial/__test_support';
import {exhibitSamples, labeledLines} from '@pages/Demos/__test_support';

type ItemKindLabel = 'a plain item' | 'draggable';

type ResultLabel = 'What it costs:' | 'What stays the browser’s:' | 'On an iPhone:';

const part = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'A list item that drags'});

const exhibit = async (): Promise<HTMLElement> =>
  within(await part()).findByRole('region', {name: 'The item that lifts'});

export const draggableItemPart = {
  place: async (): Promise<HTMLElement> => within(await part()).getByText(/^Drag sort · part \d+ of \d+$/),
  listed: async (group: string): Promise<string[]> =>
    within(await screen.findByRole('list', {name: group})).getAllByRole('link').map(anchor => computeAccessibleName(anchor)),
  open: async (group: string, name: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('list', {name: group})).getByRole('link', {name})),
  exhibit,
  eachIs: async (choice: ItemKindLabel): Promise<void> =>
    userEvent.click(within(await exhibit()).getByRole('radio', {name: choice})),
  chosen: async (): Promise<HTMLElement> => within(await exhibit()).getByRole('radio', {checked: true}),
  verdict: async (): Promise<HTMLElement> =>
    within(await exhibit()).getByRole('status', {name: 'what pressing and pulling does'}),
  how: async (): Promise<HTMLElement> =>
    within(await exhibit()).getByRole('status', {name: 'how the browser treats the item'}),
  announcesLine: async (label: ResultLabel): Promise<boolean> =>
    announcements.include(labeledLines.shown(await exhibit(), label)),
  resultLine: async (label: ResultLabel): Promise<HTMLElement | null> => labeledLines.ifShown(await exhibit(), label),
  marksInHtml: async (): Promise<HTMLElement[]> =>
    exhibitSamples.marksIn(exhibitSamples.html(await exhibit())),
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await exhibit()),
  foot: async (): Promise<HTMLElement> => within(await exhibit()).getAllByRole('paragraph')
    .filter(({textContent}) => (textContent ?? '').startsWith('The item that lifts.'))[0]
};

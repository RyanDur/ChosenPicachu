import {screen, within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';
import {inDocumentOrder} from '@__test_support/reading-order';

const sectionNames = [
  'The story this part builds',
  'How we will know it is done',
  'What we put in front of the trader'
];

const linesOf = (section: HTMLElement): string[] => [
  within(section).getByRole('heading', {level: 3}),
  ...within(section).getAllByRole('paragraph')
].sort(inDocumentOrder).map(line => line.textContent ?? '');

export const storyBuilt = {
  story: async (): Promise<string[]> =>
    linesOf(await screen.findByRole('region', {name: 'The story this part builds'})),
  storyHeading: async (): Promise<string> =>
    within(await screen.findByRole('region', {name: 'The story this part builds'}))
      .getByRole('heading', {level: 3}).textContent ?? '',
  examples: async (): Promise<string[][]> =>
    within(within(await screen.findByRole('region', {name: 'How we will know it is done'})).getByRole('list'))
      .getAllByRole('listitem')
      .map(example => within(example).getAllByRole('paragraph').map(line => line.textContent ?? '')),
  whatWePutInFrontOfTheTrader: async (): Promise<string[]> =>
    linesOf(await screen.findByRole('region', {name: 'What we put in front of the trader'})),
  inOrderAround: async (exhibit: string): Promise<string[]> =>
    [await screen.findByRole('region', {name: exhibit}), ...sectionNames.map(name => screen.getByRole('region', {name}))]
      .sort(inDocumentOrder)
      .map(region => computeAccessibleName(region))
};

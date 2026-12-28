import userEvent from '@testing-library/user-event';
import {is} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';

export const partsIndex = {
  find: (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Parts'}),
  list: async (): Promise<HTMLElement> => within(await screen.findByRole('navigation', {name: 'Parts'})).getAllByRole('list')[0],
  titlesIn: (index: HTMLElement): string[] => within(index).getAllByRole('link').map(link => link.textContent),
  groupIn: (index: HTMLElement, label: string): HTMLElement => within(index).getByRole('list', {name: label}),
  currentIn: (index: HTMLElement): HTMLElement => within(index).getByRole('link', {current: 'page'}),
  addressesIn: (index: HTMLElement): (string | null)[] =>
    within(index).getAllByRole('link').map(link => link.getAttribute('href')),
  follow: async (title: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('navigation', {name: 'Parts'})).getByRole('link', {name: title})),
  entryOf: (index: HTMLElement, title: string): HTMLElement =>
    within(index).getAllByRole('listitem').filter(entry => is(within(entry).queryByRole('link', {name: title})))[0],
  entrySaying: (index: HTMLElement, title: string, words: string): HTMLElement =>
    within(partsIndex.entryOf(index, title)).getByText(words),
  linkIn: (index: HTMLElement, title: string): HTMLElement => within(index).getByRole('link', {name: title}),
  saying: (index: HTMLElement, words: string): HTMLElement => within(index).getByText(words),
  sayingIfAny: (index: HTMLElement, words: string | RegExp): HTMLElement | null => within(index).queryByText(words)
};

import userEvent from '@testing-library/user-event';
import {is} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';

export const partsPanel = {
  find: (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Parts'}),
  list: async (): Promise<HTMLElement> => within(await screen.findByRole('navigation', {name: 'Parts'})).getAllByRole('list')[0],
  titlesIn: (panel: HTMLElement): string[] => within(panel).getAllByRole('link').map(link => link.textContent),
  groupIn: (panel: HTMLElement, label: string): HTMLElement => within(panel).getByRole('list', {name: label}),
  currentIn: (panel: HTMLElement): HTMLElement => within(panel).getByRole('link', {current: 'page'}),
  addressesIn: (panel: HTMLElement): (string | null)[] =>
    within(panel).getAllByRole('link').map(link => link.getAttribute('href')),
  follow: async (title: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('navigation', {name: 'Parts'})).getByRole('link', {name: title})),
  entryOf: (panel: HTMLElement, title: string): HTMLElement =>
    within(panel).getAllByRole('listitem').filter(entry => is(within(entry).queryByRole('link', {name: title})))[0],
  entrySaying: (panel: HTMLElement, title: string, words: string): HTMLElement =>
    within(partsPanel.entryOf(panel, title)).getByText(words),
  linkIn: (panel: HTMLElement, title: string): HTMLElement => within(panel).getByRole('link', {name: title}),
  saying: (panel: HTMLElement, words: string): HTMLElement => within(panel).getByText(words),
  sayingIfAny: (panel: HTMLElement, words: string | RegExp): HTMLElement | null => within(panel).queryByText(words)
};

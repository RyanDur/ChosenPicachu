import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {is, maybe} from '@ryandur/sand';
import {roleText} from '@__test_support/roleText';

const holdsList = (alert: HTMLElement): boolean => is(within(alert).queryAllByRole('list', {hidden: true}).length);

const panel = (): HTMLElement | null =>
  maybe(screen.queryAllByRole('alert', {hidden: true}).find(holdsList)).orNull();

const saysIfAny = (message: string): HTMLElement | null =>
  maybe(panel()).map(raised => within(raised).queryByText(message)).orNull();

const saying = (message: string): HTMLElement[] =>
  screen.queryAllByRole('alert').filter(holdsList).flatMap(raised => within(raised).queryAllByText(message));

export const banners = {
  raise: async (trouble = screen.getByRole('button', {name: 'trouble'})): Promise<void> => userEvent.click(trouble),
  raisers: (): HTMLElement[] => screen.getAllByRole('button', {name: 'trouble'}),
  saying,
  says: (message: string): Promise<HTMLElement> => roleText.one(`banners say ${message}`, () => saying(message)),
  saysIfAny,
  panel
};

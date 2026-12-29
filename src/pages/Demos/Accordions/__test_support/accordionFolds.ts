import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Control = 'checkbox' | 'radio';

const foldsGroup = (): HTMLElement => screen.getByRole('group', {name: 'folds'});

export const accordionFolds = (kind: Control) => ({
  controls: (): HTMLElement[] => within(foldsGroup()).getAllByRole(kind),
  control: (bar: string): HTMLElement => within(foldsGroup()).getByRole(kind, {name: bar}),
  press: (bar: string): Promise<void> => userEvent.click(within(foldsGroup()).getByText(bar)),
  items: (): HTMLElement[] => within(foldsGroup()).getAllByRole('listitem'),
  articles: (): HTMLElement[] => screen.queryAllByRole('article')
});

export const foldTextUnder = (bar: string): HTMLElement => screen.getByRole('region', {name: bar});

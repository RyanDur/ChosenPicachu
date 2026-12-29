import {maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Control = 'checkbox' | 'radio';

export const accordionFolds = (kind: Control, exhibit?: HTMLElement) => {
  const foldsGroup = (): HTMLElement => maybe(exhibit).map(holder => within(holder)).orElse(screen).getByRole('group', {name: 'folds'});
  return {
    controls: (): HTMLElement[] => within(foldsGroup()).getAllByRole(kind),
    control: (bar: string): HTMLElement => within(foldsGroup()).getByRole(kind, {name: bar}),
    press: (bar: string): Promise<void> => userEvent.click(within(foldsGroup()).getByText(bar)),
    pressFirst: (): Promise<void> => userEvent.click(within(within(foldsGroup()).getAllByRole('listitem')[0]).getByText(/^\w+$/)),
    items: (): HTMLElement[] => within(foldsGroup()).getAllByRole('listitem'),
    articles: (): HTMLElement[] => screen.queryAllByRole('article')
  };
};

export const regionNamed = (name: string): HTMLElement => screen.getByRole('region', {name});

export const foldTextUnder = (bar: string): HTMLElement => regionNamed(bar);

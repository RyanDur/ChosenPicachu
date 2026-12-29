import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Control = 'checkbox' | 'radio';

const inside = (kind: Control, exhibit: HTMLElement) => {
  const foldsGroup = (): HTMLElement => within(exhibit).getByRole('group', {name: 'folds'});
  return {
    controls: (): HTMLElement[] => within(foldsGroup()).getAllByRole(kind),
    control: (bar: string): HTMLElement => within(foldsGroup()).getByRole(kind, {name: bar}),
    press: (bar: string): Promise<void> => userEvent.click(within(foldsGroup()).getByText(bar)),
    pressFirst: (): Promise<void> => userEvent.click(within(within(foldsGroup()).getAllByRole('listitem')[0]).getByText(/^\w+$/)),
    items: (): HTMLElement[] => within(foldsGroup()).getAllByRole('listitem'),
    articles: (): HTMLElement[] => within(exhibit).queryAllByRole('article')
  };
};

export const accordionFolds = {
  of: (kind: Control) => inside(kind, document.body),
  inside,
  region: (name: string): HTMLElement => screen.getByRole('region', {name})
};

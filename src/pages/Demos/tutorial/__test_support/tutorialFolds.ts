import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {is, maybe, not} from '@ryandur/sand';

export const tutorialFolds = {
  titled: (root: HTMLElement, title: string): HTMLElement => within(root).getByRole('group', {name: title}),
  stepHeaded: (root: HTMLElement, title: string): HTMLElement => {
    const headed = within(root).getAllByRole('listitem').filter(item => is(within(item).queryByRole('heading', {name: title})));
    return maybe(headed.find(item => not(headed.some(inner => inner !== item && item.contains(inner))))).either(
      step => step,
      () => {
        throw new Error(`no step headed ${title}`);
      });
  },
  tally: (fold: HTMLElement): HTMLElement => within(fold).getByText(/^\d+ steps?$/),
  queryTally: (fold: HTMLElement): HTMLElement | null => within(fold).queryByText(/^\d+ steps?$/),
  stepTitles: (fold: HTMLElement): string[] => within(within(fold).getByRole('list', {name: 'the steps'})).getAllByRole('listitem')
    .map(step => within(step).getAllByRole('heading')[0].textContent),
  press: async (root: HTMLElement, title: string): Promise<HTMLElement> => {
    const fold = within(root).getByRole('group', {name: title});
    await userEvent.click(within(fold).getByRole('heading', {name: title}));
    return fold;
  }
};

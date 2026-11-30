import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {is, maybe, not} from '@ryandur/sand';

export const recipeFolds = {
  story: (root: HTMLElement, title: string): HTMLElement => within(root).getByRole('group', {name: title}),
  queryStory: (root: HTMLElement, title: string): HTMLElement | null => within(root).queryByRole('group', {name: title}),
  itemOf: (story: HTMLElement): HTMLElement => maybe(within(document.body).getAllByRole('listitem').find(item =>
    item.contains(story) && not(within(item).queryAllByRole('listitem').some(inner => inner.contains(story))))).either(
    item => item,
    () => {
      throw new Error('no list item holds the story');
    }),
  steps: (story: HTMLElement): HTMLElement[] => within(within(story).getByRole('list', {name: 'the steps'})).getAllByRole('listitem'),
  stepHeaded: (root: HTMLElement, title: string): HTMLElement => {
    const headed = within(root).getAllByRole('listitem').filter(item => is(within(item).queryByRole('heading', {name: title})));
    return maybe(headed.find(item => not(headed.some(inner => inner !== item && item.contains(inner))))).either(
      step => step,
      () => {
        throw new Error(`no step headed ${title}`);
      });
  },
  stepTitled: (root: HTMLElement, title: string): HTMLElement => within(root).getByRole('heading', {name: title}),
  queryStepTitled: (root: HTMLElement, title: string): HTMLElement | null => within(root).queryByRole('heading', {name: title}),
  tally: (story: HTMLElement): HTMLElement => within(story).getByText(/^\d+ steps?$/),
  queryTally: (story: HTMLElement): HTMLElement | null => within(story).queryByText(/^\d+ steps?$/),
  stepTitles: (story: HTMLElement): string[] => within(within(story).getByRole('list', {name: 'the steps'})).getAllByRole('listitem')
    .map(step => within(step).getAllByRole('heading')[0].textContent),
  press: async (root: HTMLElement, title: string): Promise<HTMLElement> => {
    const story = within(root).getByRole('group', {name: title});
    await userEvent.click(within(story).getByRole('heading', {name: title}));
    return story;
  },
  reveals: (root: HTMLElement): HTMLElement[] => within(root).getAllByRole('group', {name: 'how I built it'}),
  revealed: async (step: HTMLElement): Promise<HTMLElement> => {
    const reveal = within(step).getByRole('group', {name: 'how I built it'});
    await userEvent.click(within(reveal).getByText('how I built it'));
    return reveal;
  },
  sourceLink: (reveal: HTMLElement, name: string): HTMLElement => within(reveal).getByRole('link', {name}),
  opened: (details: readonly HTMLElement[]): HTMLElement[] => details.filter(fold => fold.hasAttribute('open'))
};

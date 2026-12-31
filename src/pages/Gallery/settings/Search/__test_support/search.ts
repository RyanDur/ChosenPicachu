import {galleryHeader} from '@pages/Gallery/__test_support';
import {within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const query = (): HTMLElement => galleryHeader.region().getByRole('combobox', {name: 'Search'});
const submitButton = (): HTMLElement => galleryHeader.region().getByRole('button', {name: 'submit search'});
const resetButton = (): HTMLElement => galleryHeader.region().getByRole('button', {name: 'reset search'});
const suggestions = (): HTMLElement => {
  const field = query();
  if (field instanceof HTMLInputElement && field.list) return field.list;
  throw new Error('the search field offers no suggestions');
};

export const search = {
  bar: {
    query,
    submitButton,
    resetButton,
    type: async (word: string): Promise<void> => userEvent.type(query(), word),
    rubOut: async (): Promise<void> => userEvent.clear(query()),
    sendWithEnter: async (): Promise<void> => userEvent.type(query(), '{Enter}'),
    moveInto: async (): Promise<void> => userEvent.click(query()),
    resetByKeyboard: async (): Promise<void> => {
      await userEvent.click(query());
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
    },
    submit: async (): Promise<void> => userEvent.click(submitButton()),
    reset: async (): Promise<void> => userEvent.click(resetButton()),
    focusMovesOn: async (): Promise<void> => userEvent.tab(),
    suggestions,
    offered: (): string[] =>
      within(suggestions()).getAllByRole('option', {hidden: true}).map(({textContent}) => textContent ?? '')
  }
};

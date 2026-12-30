import {galleryHeader} from '@pages/Gallery/__test_support';
import {within} from '@testing-library/react';
import {heldClock} from '@__test_support/heldClock';
import userEvent, {type UserEvent} from '@testing-library/user-event';

type Hands = Pick<UserEvent, 'type' | 'click' | 'clear' | 'tab'> & {
  readonly keyboard: (keys: string) => Promise<unknown>;
};

const searchBarOf = (user: Hands) => {
  const query = (): HTMLElement => galleryHeader.region().getByRole('combobox', {name: 'Search'});
  const submitButton = (): HTMLElement => galleryHeader.region().getByRole('button', {name: 'submit search'});
  const resetButton = (): HTMLElement => galleryHeader.region().getByRole('button', {name: 'reset search'});
  const suggestions = (): HTMLElement => {
    const field = query();
    if (field instanceof HTMLInputElement && field.list) return field.list;
    throw new Error('the search field offers no suggestions');
  };
  return {
    query,
    submitButton,
    resetButton,
    type: (word: string): Promise<void> => user.type(query(), word),
    rubOut: (): Promise<void> => user.clear(query()),
    sendWithEnter: (): Promise<void> => user.type(query(), '{Enter}'),
    moveInto: (): Promise<void> => user.click(query()),
    resetByKeyboard: async (): Promise<void> => {
      await user.click(query());
      await user.tab();
      await user.keyboard('{Enter}');
    },
    submit: (): Promise<void> => user.click(submitButton()),
    reset: (): Promise<void> => user.click(resetButton()),
    focusMovesOn: (): Promise<void> => user.tab(),
    suggestions,
    offered: (): string[] => within(suggestions()).getAllByRole('option', {hidden: true}).map(({textContent}) => textContent ?? '')
  };
};

export const search = {
  bar: searchBarOf(userEvent),
  held: () => {
    heldClock.hold();
    return {
      ...searchBarOf(userEvent.setup({advanceTimers: vi.advanceTimersByTime})),
      pauseEnds: (): Promise<void> => heldClock.moves(60_000)
    };
  }
};

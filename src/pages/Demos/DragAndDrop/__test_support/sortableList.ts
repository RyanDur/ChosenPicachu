import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const untilTheTabMounts = {timeout: 5000};

const grip = (item: string): HTMLElement => screen.getByRole('button', {name: `grip for ${item}`});

const fingerDown = async (item: string): Promise<void> => {
  await userEvent.pointer({keys: '[TouchA>]', target: grip(item)});
};

export const sortableList = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('list', {name: 'sortable list'}, untilTheTabMounts),
  itemsIn: (list: HTMLElement): HTMLElement[] => within(list).getAllByRole('listitem'),
  fingerDown,
  fingerTap: async (item: string): Promise<void> => {
    await userEvent.pointer({keys: '[TouchA]', target: grip(item)});
  }
};

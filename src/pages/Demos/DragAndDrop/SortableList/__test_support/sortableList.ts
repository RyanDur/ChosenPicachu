import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {tabMountPatience} from '@pages/Demos/__test_support/tabMountPatience';

const grip = (item: string): HTMLElement => screen.getByRole('button', {name: `grip for ${item}`});

const fingerDown = async (item: string): Promise<() => Promise<void>> => {
  const finger = userEvent.setup();
  await finger.pointer({keys: '[TouchA>]', target: grip(item)});
  return () => finger.pointer({keys: '[/TouchA]', target: grip(item)});
};

export const sortableList = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('list', {name: 'sortable list'}, tabMountPatience),
  itemsIn: (list: HTMLElement): HTMLElement[] => within(list).getAllByRole('listitem'),
  fingerDown
};

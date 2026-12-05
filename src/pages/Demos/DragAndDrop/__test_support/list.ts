import {fireEvent, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const untilTheTabMounts = {timeout: 5000};

const grip = (item: string): HTMLElement => screen.getByRole('button', {name: `grip for ${item}`});

const theList = (): HTMLElement => screen.getByRole('list', {name: 'sortable list'});

const itemNamed = (item: string): HTMLElement => {
  const named = within(theList()).getAllByRole('listitem').find(({textContent}) => textContent === item);
  if (named) return named;
  throw new Error(`the sortable list has no item named ${item}`);
};

const carrying = {dataTransfer: {}};

const overNeighbor = (neighbor: string, clientX: number): void => {
  fireEvent(itemNamed(neighbor),
    Object.assign(new MouseEvent('dragover', {bubbles: true, cancelable: true, clientX}), carrying));
};

const lift = (item: string): void => {
  fireEvent.dragStart(itemNamed(item), carrying);
};

const carryPast = (lifted: string, neighbor: string): void => {
  lift(lifted);
  overNeighbor(neighbor, 1);
};

const fingerDown = async (item: string): Promise<void> => {
  await userEvent.pointer({keys: '[TouchA>]', target: grip(item)});
};

export const sortableList = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('list', {name: 'sortable list'}, untilTheTabMounts),
  heldBy: (holder: HTMLElement): HTMLElement => within(holder).getByRole('list', {name: 'sortable list'}),
  itemsIn: (list: HTMLElement): HTMLElement[] => within(list).getAllByRole('listitem'),
  seats: (): string[] => within(theList()).getAllByRole('listitem').map(({textContent}) => textContent ?? ''),
  moveReport: (): HTMLElement => screen.getByRole('status', {name: 'move report'}),
  fingerDown,
  lift,
  carryPast,
  carryBackPast: (neighbor: string): void => overNeighbor(neighbor, -1),
  cancel: (lifted: string): void => {
    fireEvent.dragEnd(itemNamed(lifted), carrying);
  },
  letGoInTheList: (lifted: string): void => {
    fireEvent.drop(theList(), carrying);
    fireEvent.dragEnd(itemNamed(lifted), carrying);
  },
  fingerTap: async (item: string): Promise<void> => {
    await userEvent.pointer({keys: '[TouchA]', target: grip(item)});
  },
  moveByKey: async (item: string, key: string): Promise<void> => {
    grip(item).focus();
    await userEvent.keyboard(key);
  }
};

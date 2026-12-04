import {fireEvent, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const untilTheTabMounts = {timeout: 5000};

const grip = (item: string): HTMLElement => screen.getByRole('button', {name: `grip for ${item}`});

const theList = (): HTMLElement => screen.getByRole('list', {name: 'sortable list'});

const dropTargets = (): HTMLElement[] => [theList(), ...within(theList()).getAllByRole('listitem')];

const acceptsADrag = (target: HTMLElement): boolean =>
  !fireEvent.dragOver(target, {dataTransfer: {dropEffect: 'none'}}) || !fireEvent.drop(target);

const fingerDown = async (item: string): Promise<void> => {
  await userEvent.pointer({keys: '[TouchA>]', target: grip(item)});
};

export const sortableList = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('list', {name: 'sortable list'}, untilTheTabMounts),
  heldBy: (holder: HTMLElement): HTMLElement => within(holder).getByRole('list', {name: 'sortable list'}),
  itemsIn: (list: HTMLElement): HTMLElement[] => within(list).getAllByRole('listitem'),
  seats: (): string[] =>
    within(screen.getByRole('list', {name: 'sortable list'})).getAllByRole('listitem').map(({textContent}) => textContent ?? ''),
  acceptsADragFromOutside: (): boolean => dropTargets().some(acceptsADrag),
  acceptsItsOwnItem: (item: string): boolean => {
    fireEvent.dragStart(within(theList()).getByText(item), {dataTransfer: {effectAllowed: 'none'}});
    return dropTargets().every(acceptsADrag);
  },
  moveReport: (): HTMLElement => screen.getByRole('status', {name: 'move report'}),
  fingerDown,
  fingerTap: async (item: string): Promise<void> => {
    await userEvent.pointer({keys: '[TouchA]', target: grip(item)});
  },
  moveByKey: async (item: string, key: string): Promise<void> => {
    grip(item).focus();
    await userEvent.keyboard(key);
  }
};

import {is, maybe} from '@ryandur/sand';
import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {tabbing} from '@pages/Demos/__test_support/tab-to';

const table = (): HTMLElement => screen.getByRole('table');

const rowOf = (name: string): Promise<HTMLElement> =>
  within(table()).findByRole('row', {name: heard => heard.startsWith(name)});

const rows = (): HTMLElement[] =>
  within(table()).getAllByRole('row').filter(row => is(within(row).queryByRole('rowheader')));

const names = (): string[] => rows().map(row => within(row).getByRole('rowheader').textContent);

const worksFromHome = (row: HTMLElement): string =>
  maybe(['Yes', 'No'].find(answer => is(within(row).queryByRole('cell', {name: answer})))).orElse('');

const actionOn = async (name: string, action: string, role: 'link' | 'button'): Promise<void> =>
  userEvent.click(within(await rowOf(name)).getByRole(role, {name: action, hidden: true}));

export const usersTable = {
  rowOf,
  rows,
  names,

  roster: async (): Promise<string[]> => {
    await within(table()).findAllByRole('rowheader');
    return names();
  },

  worksFromHome,

  grips: (): HTMLElement[] => within(table()).getAllByRole('button', {name: /move row/}),
  grip: async (name: string): Promise<HTMLElement> => within(await rowOf(name)).getByRole('button', {name: /move row/}),
  moveByKey: async (name: string, key: string): Promise<void> => {
    within(await rowOf(name)).getByRole('button', {name: /move row/}).focus();
    await userEvent.keyboard(key);
  },
  moveReport: (): HTMLElement => screen.getByRole('status', {name: 'move report'}),

  resizeHandles: (column: string): HTMLElement[] =>
    within(table()).getAllByRole('button', {name: new RegExp(`resize ${column}`)}),
  resizeByKey: async (column: string, key: string): Promise<void> => {
    await tabbing.to(within(table()).getByRole('button', {name: new RegExp(`resize ${column}`)}));
    await userEvent.keyboard(key);
  },

  sortMenu: (column: string): HTMLElement | null => within(table()).queryByRole('button', {name: `sort ${column}`}),

  titled: (name: string): HTMLElement => screen.getByRole('table', {name}),

  addNewUser: (): HTMLElement => screen.getByRole('link', {name: 'Add New User'}),
  startANewUser: (): Promise<void> => userEvent.click(screen.getByRole('link', {name: 'Add New User'})),
  addNewUserIfAny: (): HTMLElement | null => screen.queryByRole('link', {name: 'Add New User'}),

  worksFromHomeColumn: (): string[] => rows().map(worksFromHome),

  sortWorksFromHome: async (direction: string): Promise<void> => {
    const menu = screen.getByLabelText('sort works-from-home by');
    await userEvent.click(within(menu).getByRole('button', {name: direction, hidden: true}));
  },

  clone: (name: string): Promise<void> => actionOn(name, 'Clone', 'link'),
  edit: (name: string): Promise<void> => actionOn(name, 'Edit', 'link'),
  remove: (name: string): Promise<void> => actionOn(name, 'Remove', 'button')
};

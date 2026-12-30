import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const findExpand = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Expand', expanded: false});

const findCollapse = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Collapse', expanded: true});

const card = (raised: HTMLElement, name: string): HTMLElement => within(raised).getByRole('radio', {name});

export const paintOrderExhibit = {
  findCardRaised: (): Promise<HTMLElement> => screen.findByRole('group', {name: 'card raised'}),
  card,
  raise: async (raised: HTMLElement, name: string): Promise<void> => userEvent.click(card(raised, name)),
  expandCards: async (): Promise<void> => userEvent.click(await findExpand()),
  collapseCards: async (): Promise<void> => userEvent.click(await findCollapse()),
  findCollapse,
  findExpand,
  collapseOnOffer: (): HTMLElement => screen.getByRole('button', {name: 'Collapse', expanded: true}),
  expandOnOffer: (): HTMLElement | null => screen.queryByRole('button', {name: 'Expand'})
};

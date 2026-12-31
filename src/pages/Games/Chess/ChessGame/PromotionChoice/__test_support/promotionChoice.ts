import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';

const ifAny = (): HTMLElement | null => screen.queryByRole('dialog', {name: 'The pawn becomes a'});

const shown = (): HTMLElement => screen.getByRole('dialog', {name: 'The pawn becomes a'});

const offers = (): (string | null)[] =>
  within(within(shown()).getByRole('group', {name: 'The pawn becomes a'})).getAllByRole('button')
    .map(choice => computeAccessibleName(choice));

const become = async (kind: 'Queen' | 'Rook' | 'Bishop' | 'Knight'): Promise<void> =>
  userEvent.click(within(shown()).getByRole('button', {name: kind}));

const takeMoveBack = async (): Promise<void> =>
  userEvent.click(within(shown()).getByRole('button', {name: 'Take the move back'}));

export const promotionChoice = {ifAny, offers, become, takeMoveBack};

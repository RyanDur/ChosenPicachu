import {screen, within} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import userEvent from '@testing-library/user-event';

const theChoice = (): Promise<HTMLElement> => screen.findByRole('group', {name: 'The columns’ widths'});
const whatTheColumnsDid = (): Promise<HTMLElement> => screen.findByRole('status', {name: 'what the columns did'});

export const widthsChoice = {
  chosen: async (): Promise<HTMLElement> => within(await theChoice()).getByRole('radio', {checked: true}),
  choose: async (widths: 'sized by what is in them' | 'dealt by the style sheet'): Promise<void> =>
    userEvent.click(within(await theChoice()).getByRole('radio', {name: widths})),
  whatTheColumnsDid,
  lineUnderTheResult: async (): Promise<Element | null> =>
    maybe((await whatTheColumnsDid()).nextElementSibling).orNull()
};

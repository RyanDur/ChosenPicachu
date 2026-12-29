import {maybe} from '@ryandur/sand';
import {screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {tabbing} from '@__test_support/tabbing';

const hideParts = (): Promise<HTMLElement> =>
  screen.findByRole('button', {name: 'Hide parts'});

export const partsHead = {
  offersHideParts: (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Hide parts', expanded: true}),
  offersShowParts: (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Show parts', expanded: false}),
  showParts: async (): Promise<void> =>
    userEvent.click(await screen.findByRole('button', {name: 'Show parts', expanded: false})),
  panelControlled: async (): Promise<HTMLElement | null> =>
    maybe((await hideParts()).getAttribute('aria-controls')).mBind(id => maybe(document.getElementById(id))).orNull(),
  enterOnHideParts: async (): Promise<void> => {
    const hide = await hideParts();
    await waitFor(() => {
      if (hide.hasAttribute('disabled')) throw new Error('Hide parts waits for the script');
    });
    await tabbing.to(hide);
    await userEvent.keyboard('{Enter}');
  }
};

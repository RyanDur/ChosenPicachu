import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {maybe} from '@ryandur/sand';

const hideButton = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Hide details', expanded: true});

const showButton = (): Promise<HTMLElement> => screen.findByRole('button', {name: 'Show details', expanded: false});

const hides = async (): Promise<void> => userEvent.click(await hideButton());

const shows = async (): Promise<void> => userEvent.click(await showButton());

const panelControlled = async (): Promise<HTMLElement | null> =>
  maybe((await hideButton()).getAttribute('aria-controls')).mBind(id => maybe(document.getElementById(id))).orNull();

const offered = (): HTMLElement[] => screen.queryAllByRole('button', {name: /^(Hide|Show) details$/});

export const movesCardFold = {hideButton, showButton, hides, shows, panelControlled, offered};

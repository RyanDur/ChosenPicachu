import {screen} from '@testing-library/react';

const found = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const turnSaid = async (): Promise<string | null> =>
  (await screen.findByText(/^(White|Black) to move$/, {selector: 'p'})).textContent;

export const movesCard = {found, turnSaid};

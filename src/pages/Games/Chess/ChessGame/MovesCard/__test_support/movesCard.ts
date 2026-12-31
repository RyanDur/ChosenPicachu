import {screen} from '@testing-library/react';
import {roleText} from '@__test_support/roleText';

const found = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const turnSaid = async (): Promise<string | null> =>
  (await roleText.find(await found(), 'paragraph', /^(White|Black) to move$/)).textContent;

export const movesCard = {found, turnSaid};

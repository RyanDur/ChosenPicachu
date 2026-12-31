import {screen} from '@testing-library/react';
import {roleText} from '@__test_support/roleText';

const found = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

const turnSaid = async (): Promise<string | null> =>
  (await roleText.find(await found(), 'paragraph', /^(White|Black) to move$/)).textContent;

const says = async (words: RegExp): Promise<HTMLElement> => roleText.find(await found(), 'paragraph', words);

const saysIfAny = async (words: string): Promise<HTMLElement | null> =>
  roleText.ifAny(await found(), words);

export const movesCard = {found, turnSaid, says, saysIfAny};

import {screen, within} from '@testing-library/react';

const found = (): Promise<HTMLElement> => screen.findByRole('article', {name: 'Chess club'});

const says = async (words: string): Promise<HTMLElement> => within(await found()).getByText(words);

const heading = (): Promise<HTMLElement> => screen.findByRole('heading', {level: 2, name: 'Chess club'});

export const chessClub = {found, says, heading};

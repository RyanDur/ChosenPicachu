import {screen} from '@testing-library/react';

const found = async (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Moves'});

export const movesCard = {found};

import {screen} from '@testing-library/react';

const named = (name: string): Promise<HTMLElement> => screen.findByRole('timer', {name});

const allIfAny = (): HTMLElement[] => screen.queryAllByRole('timer');

export const sideClock = {named, allIfAny};

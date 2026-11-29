import {screen} from '@testing-library/react';

export const cardAWears = {
  query: (): HTMLElement | null => screen.queryByRole('region', {name: 'What card A wears'})
};

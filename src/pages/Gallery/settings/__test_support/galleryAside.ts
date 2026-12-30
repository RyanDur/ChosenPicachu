import {screen, within} from '@testing-library/react';

export const galleryAside = {
  region: () => within(screen.getByRole('complementary', {name: 'gallery settings'}))
};

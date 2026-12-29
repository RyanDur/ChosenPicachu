import {screen, within} from '@testing-library/react';

export const galleryHeader = {
  region: () => within(screen.getByRole('banner'))
};

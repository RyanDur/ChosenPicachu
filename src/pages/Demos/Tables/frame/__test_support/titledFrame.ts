import {screen} from '@testing-library/react';
import {tabMountPatience} from '@pages/Demos/__test_support/tabMountPatience';

const found = async (title: string): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle(title, {}, tabMountPatience);
  if (frame instanceof HTMLIFrameElement) return frame;
  throw new Error(`what is titled ${title} is no frame`);
};

export const titledFrame = {found};

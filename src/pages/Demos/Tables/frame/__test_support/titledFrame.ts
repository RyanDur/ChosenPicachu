import {screen} from '@testing-library/react';
import {tabMountPatience} from '@pages/Demos/__test_support/tabMountPatience';

const found = async (title: string): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle(title, {}, tabMountPatience);
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

export const titledFrame = {found};

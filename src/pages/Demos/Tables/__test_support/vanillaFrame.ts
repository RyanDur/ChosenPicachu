import {screen} from '@testing-library/react';

const found = async (title: string): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle(title);
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

export const vanillaFrame = {found};

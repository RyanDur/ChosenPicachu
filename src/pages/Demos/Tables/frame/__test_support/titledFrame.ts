import {screen} from '@testing-library/react';
import {tablesTabPatience} from '../../__test_support/tablesTabPatience';

const found = async (title: string): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle(title, {}, tablesTabPatience);
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

export const titledFrame = {found};

import {screen} from '@testing-library/react';
import {untilTheTablesTabRenders} from '../../../__test_support/patience';

const found = async (title: string): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle(title, {}, untilTheTablesTabRenders);
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

export const vanillaFrame = {found};

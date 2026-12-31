import {waitFor} from '@testing-library/react';

const found = (described: string, search: () => readonly HTMLElement[]): Promise<HTMLElement> => waitFor(() => {
  const elements = search();
  if (elements.length === 1) return elements[0];
  throw new Error(`${elements.length} ${described}, not one`);
});

export const onlyOne = {found};

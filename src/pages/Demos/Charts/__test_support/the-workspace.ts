import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The workspace'});

const lineLedBy = async (lead: string): Promise<HTMLElement> => {
  const line = (await within(await thePart()).findByText(lead)).parentElement;
  if (line) return line;
  throw new Error(`${lead} sits in no line`);
};

export const theWorkspacePart = {
  find: thePart,
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^The trader reads several charts /),
  verdict: async (): Promise<HTMLElement> => within(await thePart()).findByText(/ on the desk: /),
  backLine: (): Promise<HTMLElement> => lineLedBy('Back:'),
  linkLine: (): Promise<HTMLElement> => lineLedBy('The link to this desk:'),
  tryLink: async (): Promise<HTMLElement> =>
    within(await thePart()).findByRole('link', {name: 'try pie,bogus,pie,candles:day'})
};

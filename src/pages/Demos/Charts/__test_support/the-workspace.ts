import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The workspace'});

export const theWorkspacePart = {
  find: thePart,
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^The trader reads several charts /),
  verdict: async (): Promise<HTMLElement> => within(await thePart()).findByText(/ on the desk: /),
  backLine: async (): Promise<HTMLElement | null> =>
    (await within(await thePart()).findByText('Back:')).parentElement,
  tryLink: async (): Promise<HTMLElement> =>
    within(await thePart()).findByRole('link', {name: 'try pie,bogus,pie,candles:day'})
};

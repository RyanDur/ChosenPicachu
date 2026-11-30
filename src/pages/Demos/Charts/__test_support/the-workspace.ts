import {screen, within} from '@testing-library/react';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The workspace'});

const termFor = async (words: string | RegExp): Promise<HTMLElement> =>
  within(await thePart()).findByText(words, {selector: 'dt'});

const describedBy = (term: HTMLElement): HTMLElement => {
  const description = term.nextElementSibling;
  if (description instanceof HTMLElement && description.tagName === 'DD') return description;
  throw new Error(`${term.textContent} describes nothing`);
};

export const theWorkspacePart = {
  find: thePart,
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^The trader reads several charts /),
  termFor,
  describedBy,
  description: async (term: string): Promise<HTMLElement> => describedBy(await termFor(term)),
  tryLink: async (): Promise<HTMLElement> =>
    within(await thePart()).findByRole('link', {name: 'try pie,bogus,pie,candles:day'}),
  copyButton: async (): Promise<HTMLElement> =>
    within(await thePart()).findByRole('button', {name: 'copy the link to this desk'}),
  copyOutcome: async (words: string): Promise<HTMLElement> => within(await thePart()).findByText(words, {selector: 'output'}),
  shownCopyOutcome: async (words: string): Promise<HTMLElement | null> =>
    within(await thePart()).queryByText(words, {selector: 'output'})
};

export const clipboards = {
  accepting: (): {written: string[]; writeText: (text: string) => Promise<void>} => {
    const written: string[] = [];
    return {written, writeText: async text => void written.push(text)};
  },
  refusing: {writeText: (): Promise<void> => Promise.reject(new Error('the browser refused the copy'))}
};

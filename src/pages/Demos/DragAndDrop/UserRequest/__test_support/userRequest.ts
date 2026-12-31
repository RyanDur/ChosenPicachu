import {screen, within} from '@testing-library/react';

const find = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'What the user asked for'});

export const userRequest = {
  find,
  lastParagraph: async (): Promise<string> => {
    const paragraphs = within(await find()).getAllByRole('paragraph');
    return paragraphs[paragraphs.length - 1].textContent ?? '';
  },
  quotedBy: async (by: string): Promise<HTMLElement> => within(await find()).getByRole('figure', {name: by}),
  clues: async (): Promise<string[]> =>
    within(await find()).getAllByRole('term').map(({textContent}) => textContent ?? ''),
  timesSaid: (phrase: string): number => screen.queryAllByText(words => words.includes(phrase)).length,
  quotes: (): HTMLElement[] => screen.getAllByText(/^These priorities are mine/)
};

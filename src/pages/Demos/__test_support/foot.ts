import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const theFoot = (): Promise<HTMLElement> => screen.findByRole('navigation', {name: 'Parts, in order'});

const waysBack = (): string[] => screen.queryAllByRole('link', {name: /^Previous/}).map(link => link.textContent);

const visitPart = async (title: string): Promise<void> => {
  await userEvent.click(within(await screen.findByRole('navigation', {name: 'Parts'})).getByRole('link', {name: title}));
  await screen.findByRole('region', {name: title});
};

export const pageFoot = {
  leadsOn: async (): Promise<(string | null)[][]> =>
    within(await theFoot()).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')]),
  follow: async (name: string): Promise<void> => userEvent.click(within(await theFoot()).getByRole('link', {name})),
  waysBackFromEach: (titles: string[]): Promise<string[]> => titles.reduce(async (found: Promise<string[]>, title) => {
    const before = await found;
    await visitPart(title);
    return [...before, ...waysBack()];
  }, Promise.resolve([]))
};

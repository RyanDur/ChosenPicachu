import {within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';

const numbersIn = (holder: HTMLElement): string[] =>
  within(holder).getAllByText(/^\d+$/).map(({textContent}) => textContent ?? '');

const codeOf = (line: HTMLElement): string => {
  const text = (line.textContent ?? '').trimEnd();
  return text.slice(0, text.length - numbersIn(line).join('').length).trim();
};

export const listings = {
  headings: (holder: HTMLElement): string[] => within(holder).getAllByRole('figure')
    .map(figure => computeAccessibleName(figure))
    .filter(name => name.includes(' · ')),
  headed: (holder: HTMLElement, heading: string): HTMLElement => within(holder).getByRole('figure', {name: heading}),
  numberedLines: (listing: HTMLElement): [string, string[]][] =>
    within(listing).getAllByRole('mark').map(line => [codeOf(line), numbersIn(line)]),
  noteNumbers: (listing: HTMLElement): string[] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem').map(note => numbersIn(note)[0]),
  linksInNote: (listing: HTMLElement, number: string): (string | null)[][] => {
    const note = within(within(listing).getByRole('list')).getAllByRole('listitem')
      .filter(item => numbersIn(item)[0] === number)[0];
    return within(note).getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')]);
  },
  sourceLink: (listing: HTMLElement): (string | null)[] => {
    const link = within(listing).getByRole('link', {name: /on GitHub$/});
    return [link.textContent, link.getAttribute('href')];
  },
  workingCode: (holder: HTMLElement): (string | null)[][] =>
    within(within(holder).getByText(/^The working code on the site:/)).getAllByRole('link')
      .map(link => [link.textContent, link.getAttribute('href')])
};

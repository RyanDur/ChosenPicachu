import {within} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';
import {inDocumentOrder} from '@__test_support/reading-order';

const partsOf = (piece: HTMLElement): string[] => {
  const whenLines = within(piece).queryAllByRole('note');
  return [...within(piece).getAllByRole('paragraph'), ...whenLines].sort(inDocumentOrder)
    .map(part => whenLines.includes(part) ? 'when it runs' : 'a note');
};

const numbersIn = (holder: HTMLElement): string[] =>
  within(holder).getAllByText(/^\d+$/).map(({textContent}) => textContent ?? '');

export const listings = {
  headings: (holder: HTMLElement): string[] => within(holder).getAllByRole('figure')
    .map(figure => computeAccessibleName(figure))
    .filter(name => name.includes(' · ')),
  headed: (holder: HTMLElement, heading: string): HTMLElement => within(holder).getByRole('figure', {name: heading}),
  noteNumbers: (listing: HTMLElement): string[] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem').map(note => numbersIn(note)[0]),
  steps: (listing: HTMLElement): string[][] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem')
      .map(piece => [
        within(piece).getAllByRole('paragraph')[0].textContent.split(/[.:]/)[0],
        within(piece).getByRole('note').textContent
      ]),
  stepParts: (listing: HTMLElement): string[][] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem')
      .map(partsOf),
  stepsRead: (listing: HTMLElement): string[] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem').map(({textContent}) => textContent),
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

import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {inDocumentOrder} from '@__test_support/reading-order';

const theStories = (): HTMLElement => screen.getByRole('list', {name: 'the stories'});

const linesOf = (card: HTMLElement): string[] => [
  ...within(card).getAllByRole('paragraph'),
  within(card).getByRole('heading', {level: 4}),
  within(card).getByRole('link')
].sort(inDocumentOrder).map(line => line.textContent ?? '');

export const tableStories = {
  cards: (): string[][] => within(theStories()).getAllByRole('listitem').map(linesOf),
  headings: (): string[] => within(theStories()).getAllByRole('heading', {level: 4}).map(heading => heading.textContent ?? ''),
  paragraphsOf: (story: number): string[] => within(within(theStories()).getAllByRole('listitem')[story - 1])
    .getAllByRole('paragraph').map(paragraph => paragraph.textContent ?? ''),
  paragraphs: (): string[] => screen.getAllByRole('paragraph').map(paragraph => paragraph.textContent ?? ''),
  followToItsPart: (story: number): Promise<void> =>
    userEvent.click(within(within(theStories()).getAllByRole('listitem')[story - 1]).getByRole('link')),
  wholeStory: (): HTMLElement => screen.getByRole('region', {name: 'The story'}),
  wholeStoryAndCardsInOrder: (): string[] =>
    [theStories(), tableStories.wholeStory()].sort(inDocumentOrder).map(element => computeAccessibleName(element))
};

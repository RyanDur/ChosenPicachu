import {screen, within} from '@testing-library/react';

const theStories = (): HTMLElement => screen.getByRole('list', {name: 'the stories'});

const linesOf = (card: HTMLElement): string[] => Array.from(card.children)
  .flatMap(line => line instanceof HTMLElement && line.tagName === 'HGROUP' ? Array.from(line.children) : [line])
  .map(line => line.textContent ?? '');

export const tableStories = {
  cards: (): string[][] => within(theStories()).getAllByRole('listitem').map(linesOf),
  headings: (): string[] => within(theStories()).getAllByRole('heading', {level: 4}).map(heading => heading.textContent ?? ''),
  paragraphsOf: (story: number): string[] => within(within(theStories()).getAllByRole('listitem')[story - 1])
    .getAllByRole('paragraph').map(paragraph => paragraph.textContent ?? ''),
  links: (): string[][] => within(theStories()).getAllByRole('link')
    .map(link => [link.textContent ?? '', link.getAttribute('href') ?? '']),
  wholeStory: (): HTMLElement => screen.getByRole('region', {name: 'The story'}),
  wholeStoryComesFirst: (): boolean => Boolean(
    tableStories.wholeStory().compareDocumentPosition(theStories()) & Node.DOCUMENT_POSITION_FOLLOWING)
};

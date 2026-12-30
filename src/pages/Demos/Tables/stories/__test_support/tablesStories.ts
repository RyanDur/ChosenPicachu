import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {readingOrder} from '@__test_support/readingOrder';
import {storiesHeading} from '@pages/Demos/headings';

const theStories = (): HTMLElement => screen.getByRole('list', {name: 'the stories'});

const linesOf = (card: HTMLElement): string[] => [
  ...within(card).getAllByRole('paragraph'),
  within(card).getByRole('heading', {level: 3}),
  within(card).getByRole('link')
].sort(readingOrder.compare).map(line => line.textContent ?? '');

export const tablesStories = {
  cards: (): string[][] => within(theStories()).getAllByRole('listitem').map(linesOf),
  headings: (): string[] => within(theStories()).getAllByRole('heading', {level: 3}).map(heading => heading.textContent ?? ''),
  paragraphsOf: (story: number): string[] => within(within(theStories()).getAllByRole('listitem')[story - 1])
    .getAllByRole('paragraph').map(paragraph => paragraph.textContent ?? ''),
  paragraphs: (): string[] => {
    const part = within(screen.getByRole('region', {name: storiesHeading.title}));
    const foot = part.getByRole('navigation', {name: 'Parts, in order'});
    return part.getAllByRole('paragraph')
      .filter(paragraph => readingOrder.compare(paragraph, foot) < 0)
      .map(paragraph => paragraph.textContent ?? '');
  },
  followToItsPart: (story: number): Promise<void> =>
    userEvent.click(within(within(theStories()).getAllByRole('listitem')[story - 1]).getByRole('link')),
  wholeStory: (): HTMLElement => screen.getByRole('region', {name: 'The story'}),
  wholeStoryAndCardsInOrder: (): string[] =>
    [theStories(), tablesStories.wholeStory()].sort(readingOrder.compare).map(element => computeAccessibleName(element))
};

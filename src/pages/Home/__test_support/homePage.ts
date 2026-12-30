import {isInaccessible, screen, within} from '@testing-library/react';
import {not} from '@ryandur/sand';
import userEvent from '@testing-library/user-event';
import {siteLinks} from '@__test_support/siteLinks';

const article = (): HTMLElement => screen.getByRole('article');
const drawing = (): HTMLElement => within(article()).getByRole('figure', {name: /^A page, pulled apart\./});

const articleLinkElements = (): HTMLElement[] => within(article()).getAllByRole('link');
const introductions = (): HTMLElement => within(article()).getByRole('list');
const wordsParagraphs = (): HTMLElement[] => within(article()).getAllByRole('paragraph')
  .filter(paragraph => not(drawing().contains(paragraph)) && not(introductions().contains(paragraph)));

export const homePage = {
  drawing,
  firstParagraph: (): HTMLElement => wordsParagraphs()[0],
  lastWordsParagraph: (): HTMLElement => {
    const paragraphs = wordsParagraphs();
    return paragraphs[paragraphs.length - 1];
  },
  firstIntroductionHeading: (): HTMLElement => within(introductions()).getAllByRole('heading')[0],
  letteringHeard: (words: string[]): string[] =>
    words.filter(word => not(isInaccessible(within(drawing()).getByText(word)))),
  arrived: (): Promise<HTMLElement> => screen.findByRole('heading', {level: 1, name: 'The three languages'}),
  pageLinks: (): (string | null)[][] => articleLinkElements()
    .map(link => [link.textContent, link.getAttribute('href')]),
  followPageLink: (name: string): Promise<void> => {
    const named = articleLinkElements().filter(link => link.textContent === name);
    if (named.length !== 1) throw new Error(`${named.length} links on the page named ${name}, not one`);
    return userEvent.click(named[0]);
  },
  sourcesLinked: (): string[] => within(screen.getByRole('main')).getAllByRole('link')
    .map(link => link.getAttribute('href') ?? '')
    .filter(siteLinks.leadsAway)
};

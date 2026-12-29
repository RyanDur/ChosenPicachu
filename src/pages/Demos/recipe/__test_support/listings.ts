import {screen, within} from '@testing-library/react';
import {has, is, not} from '@ryandur/sand';
import {computeAccessibleName} from 'dom-accessibility-api';

const kindOf = (paragraph: HTMLElement): string => /^(Never runs|Runs|Written|Changes)\b/.test(paragraph.textContent)
  ? 'when it runs'
  : 'a note';

const numbersIn = (holder: HTMLElement): string[] =>
  within(holder).getAllByText(/^\d+$/).map(({textContent}) => textContent ?? '');

const writtenForThisPage = 'Written for this page, not taken from the site’s code.';

const isAListing = (figure: HTMLElement): boolean =>
  not(within(figure).queryAllByRole('figure').length) && is(within(figure).queryAllByRole('code').length);

const inReadingOrder = (first: HTMLElement, second: HTMLElement): number =>
  first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

const readAs = (element: HTMLElement): string => {
  if (element.textContent === writtenForThisPage) return 'Written for this page';
  return is(within(element).queryAllByRole('link', {name: /on GitHub$/}).length) ? 'a listing from the site' : 'a listing';
};

const listingsAndSentences = (holder: HTMLElement): HTMLElement[] =>
  [...within(holder).queryAllByRole('figure').filter(isAListing), ...within(holder).queryAllByText(writtenForThisPage)];

const read = (items: HTMLElement[]): string[] => [...items].sort(inReadingOrder).map(readAs);

const keepsTheRule = (exhibitRead: string[]): boolean => {
  const lastWritten = exhibitRead.lastIndexOf('a listing');
  const said = exhibitRead.filter(item => item === 'Written for this page').length;
  return lastWritten < 0
    ? not(said)
    : said === 1 && exhibitRead[lastWritten + 1] === 'Written for this page';
};

const innermost = (holders: HTMLElement[], item: HTMLElement): HTMLElement | undefined => {
  const around = holders.filter(holder => holder.contains(item));
  return around[around.length - 1];
};

const exhibitsBreakingTheRuleIn = (page: HTMLElement): string[][] => {
  const holders = [page, ...within(page).queryAllByRole('region')];
  const items = listingsAndSentences(page);
  return holders
    .map(holder => [computeAccessibleName(holder), ...read(items.filter(item => innermost(holders, item) === holder))])
    .filter(([, ...exhibitRead]) => has(exhibitRead) && not(keepsTheRule(exhibitRead)));
};

export const listings = {
  headings: (holder: HTMLElement): string[] => within(holder).getAllByRole('figure')
    .map(figure => computeAccessibleName(figure))
    .filter(name => name.includes(' · ')),
  headed: (holder: HTMLElement, heading: string): HTMLElement => within(holder).getByRole('figure', {name: heading}),
  ownHeaded: (part: HTMLElement, heading: string): HTMLElement => {
    const holders = [part, ...within(part).queryAllByRole('region')];
    return within(part).getAllByRole('figure', {name: heading})
      .filter(figure => innermost(holders, figure) === part)[0];
  },
  noteNumbers: (listing: HTMLElement): string[] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem').map(note => numbersIn(note)[0]),
  steps: (listing: HTMLElement): string[][] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem')
      .map(piece => within(piece).getAllByRole('paragraph').map(({textContent}) => textContent))
      .map(([note, when]) => [note.split(/[.:]/)[0], when]),
  stepParts: (listing: HTMLElement): string[][] =>
    within(within(listing).getByRole('list')).getAllByRole('listitem')
      .map(piece => within(piece).getAllByRole('paragraph').map(kindOf)),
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
      .map(link => [link.textContent, link.getAttribute('href')]),
  readingOrder: (holder: HTMLElement): string[] => read(listingsAndSentences(holder)),
  exhibitsBreakingTheWrittenRule: async (): Promise<string[][]> => {
    await screen.findAllByRole('code');
    return exhibitsBreakingTheRuleIn(document.body);
  }
};

import {screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {SessionEntries} from '@transport';
import {listings} from '@pages/Demos/Recipe/__test_support';
import {listingHeadings} from '@pages/Demos/Recipe';

const thePart = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The workspace'});

const says = (element: HTMLElement, words: string | RegExp): boolean =>
  typeof words === 'string' ? element.textContent === words : words.test(element.textContent ?? '');

const saying = async (role: string, words: string | RegExp): Promise<HTMLElement> => {
  const part = await thePart();
  return waitFor(() => {
    const found = within(part).getAllByRole(role).find(element => says(element, words));
    if (found) return found;
    throw new Error(`no ${role} says ${words}`);
  });
};

const lineLabeled = async (label: string): Promise<HTMLElement> => {
  const part = await thePart();
  return waitFor(() => {
    const line = within(part).getByText(label).parentElement;
    if (line) return line;
    throw new Error(`no line is labeled ${label}`);
  });
};

const tryLink = async (): Promise<HTMLElement> =>
  within(await thePart()).findByRole('link', {name: 'try pie,bogus,pie,candles:day'});

const copyButton = async (): Promise<HTMLElement> =>
  within(await thePart()).findByRole('button', {name: 'copy the link to this desk'});

const scriptListing = async (): Promise<HTMLElement> =>
  listings.ownHeaded(await thePart(), listingHeadings.script);

const movesTelling = (): Promise<HTMLElement> => saying('paragraph', /Each chart moves by its grip/);

const paragraphAfter = async (paragraph: HTMLElement): Promise<HTMLElement> => {
  const paragraphs = within(await thePart()).getAllByRole('paragraph');
  const place = paragraphs.indexOf(paragraph) + 1;
  const next = paragraphs.find((_, index) => index === place);
  if (next) return next;
  throw new Error(`no paragraph follows ${paragraph.textContent}`);
};

const theDeskLink = async (): Promise<HTMLElement> =>
  within(await lineLabeled('The link to this desk:')).getByRole('link');

const followTheDeskLink = async (): Promise<string> => {
  const link = await theDeskLink();
  const shown = link.textContent ?? '';
  await userEvent.click(link);
  return shown;
};

const theDeskWindow = async (): Promise<HTMLElement> => within(await thePart()).getByRole('figure', {
  name: 'The desk · press +, press ×, drag a grip, or focus a chart and press an arrow key'
});

const theAxesTelling = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'Label the prices and the time'});

export const theWorkspacePart = {
  axesSteps: async (): Promise<string[][]> =>
    listings.steps(listings.headed(await theAxesTelling(), listingHeadings.script)),
  axesStyleSteps: async (): Promise<string[][]> =>
    listings.steps(listings.headed(await theAxesTelling(), listingHeadings.styleSheet)),
  scriptSteps: async (): Promise<string[][]> => listings.steps(await scriptListing()),
  theDeskLink,
  followTheDeskLink,
  followInListing: async (link: string): Promise<void> =>
    userEvent.click(within(await scriptListing()).getByRole('link', {name: link})),
  followInTelling: async (heading: string, link: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('region', {name: heading})).getByRole('link', {name: link})),
  followInMovesTelling: async (link: string): Promise<void> =>
    userEvent.click(within(await movesTelling()).getByRole('link', {name: link})),
  movesTelling,
  afterTheMovesTelling: async (): Promise<HTMLElement> => paragraphAfter(await movesTelling()),
  find: thePart,
  opening: async (): Promise<HTMLElement> => within(await thePart()).getByText(/^The trader reads several charts /),
  verdict: (): Promise<HTMLElement> => saying('paragraph', / on the desk: /),
  lineLabeled,
  announcedAs: (name: string): HTMLElement | null => screen.queryByRole('status', {name}),
  tryLink,
  copyButton,
  workingCode: async (): Promise<(string | null)[][]> => listings.workingCode(await thePart()),
  scriptListing,
  caption: (): Promise<HTMLElement> => saying('paragraph', /^A desk of charts, kept in the address\. Add, move and remove /),
  chartsInTheWindow: async (): Promise<HTMLElement> =>
    within(await theDeskWindow()).getByRole('list', {name: 'charts'}),
  statusesBesideTheFeedLamp: async (): Promise<HTMLElement[]> =>
    within(await thePart()).getAllByRole('status', {name: name => name !== 'feed'}),
  reportInTheWindow: async (): Promise<HTMLElement> => within(await theDeskWindow())
    .getByRole('status', {name: 'The desk report, which a screen reader announces:'}),
  addButton: async (): Promise<HTMLElement> => within(await thePart()).findByRole('button', {name: 'Add a chart'}),
  copiesTheLink: async (): Promise<void> => userEvent.click(await copyButton()),
  triesTheMessyDesk: async (): Promise<void> => userEvent.click(await tryLink()),
  copyOutcome: (words: string): Promise<HTMLElement> => saying('status', words),
  shownCopyOutcome: async (words: string): Promise<HTMLElement | undefined> =>
    within(await thePart()).queryAllByRole('status').find(status => says(status, words)),
  sessionEntries: (urls: readonly string[], current: number): SessionEntries => ({
    entries: () => urls.map((url, index) => ({url, index})),
    currentEntry: {url: urls[current], index: current},
    addEventListener: () => undefined,
    removeEventListener: () => undefined
  })
};

export const clipboards = {
  accepting: (): {written: string[]; writeText: (text: string) => Promise<void>} => {
    const written: string[] = [];
    return {written, writeText: async text => void written.push(text)};
  },
  answeringWhenTold: (): {
    writeText: (text: string) => Promise<void>;
    copies: (press: number) => void;
    refuses: (press: number) => void;
  } => {
    const asked: {copied: () => void; refused: (reason: Error) => void}[] = [];
    return {
      writeText: () => new Promise((copied, refused) => void asked.push({copied: () => copied(), refused})),
      copies: press => asked.find((_, index) => index === press)?.copied(),
      refuses: press => asked.find((_, index) => index === press)?.refused(new Error('the browser refused the copy'))
    };
  },
  refusing: {writeText: (): Promise<void> => Promise.reject(new Error('the browser refused the copy'))}
};

import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {maybe, not} from '@ryandur/sand';
import {untilTheTablesTabRenders} from './patience';
import {inDocumentOrder} from '@__test_support/readingOrder';
import {listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';

type Headers = {
  readonly columns: HTMLElement[];
  readonly rows: HTMLElement[];
};

const tabsOpening = /^This tab is about how a feature gets built/;

const featureWords = /\b(drag\w*|resiz\w*|sort\w*|widen\w*|move[sd]?|moving|order\w*)\b/i;

const textsIn = (node: Node): Text[] => node instanceof Text ? [node] : [...node.childNodes].flatMap(textsIn);

const comesBefore = (text: Text, quote: HTMLElement): boolean =>
  (quote.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_PRECEDING) === Node.DOCUMENT_POSITION_PRECEDING;

const buildsOnName = {name: 'What this tab builds on'};

const sizeLine = /^Nine parts$/;

const traderToldUs = {name: 'What the trader told us'};
const whatTheTraderTold = (): HTMLElement => screen.getByRole('region', traderToldUs);

const region = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name}, untilTheTablesTabRenders);
const sketch = async (exhibit: string): Promise<HTMLElement> => within(await region(exhibit)).getByRole('table');
const designTable = (): HTMLElement => screen.getByRole('table', {name: 'what we choose for each need'});
const choicesIn = (table: HTMLElement): HTMLElement[] =>
  within(table).getAllByRole('row').slice(1).map(row => within(row).getAllByRole('cell')[0]);
const link = async (name: string | RegExp): Promise<HTMLElement> => {
  const panel = await screen.findByRole('navigation', {name: 'Parts'}, untilTheTablesTabRenders);
  const links = await within(await screen.findByRole('region', {name: 'Tables'}, untilTheTablesTabRenders))
    .findAllByRole('link', {name}, untilTheTablesTabRenders);
  const inTheText = links.filter(found => not(panel.contains(found)));
  if (not(inTheText.length)) {
    throw new Error(`no link named ${String(name)} outside the parts panel`);
  }
  return inTheText[0];
};
const partLink = async (name: string): Promise<HTMLElement> =>
  within(await screen.findByRole('navigation', {name: 'Parts'}, untilTheTablesTabRenders)).findByRole('link', {name}, untilTheTablesTabRenders);
const headersOf = (holder: HTMLElement): Headers =>
  ({columns: within(holder).getAllByRole('columnheader'), rows: within(holder).getAllByRole('rowheader')});

export const tablesTab = {
  titleShown: (name: string): HTMLElement | null => screen.queryByRole('heading', {name}),
  exhibitShown: (name: string): HTMLElement | null => screen.queryByRole('region', {name}),
  partLink,
  follow: async (name: string): Promise<void> => userEvent.click(await link(name)),
  followPart: async (name: string): Promise<void> => userEvent.click(await partLink(name)),
  storyListed: async (name: string): Promise<HTMLElement | null> =>
    within(await screen.findByRole('list', {name: 'Build it, one story to a part'}, untilTheTablesTabRenders))
      .queryByRole('link', {name}),
  place: (): Promise<HTMLElement> => screen.findByText(/part \d+ of \d+/),
  tabsOpening: (): HTMLElement | null => screen.queryByText(tabsOpening),
  findTabsOpening: (): Promise<HTMLElement> => screen.findByText(tabsOpening, {}, untilTheTablesTabRenders),
  featuresNamedAboveTheQuote: async (): Promise<string[]> => {
    const tab = await screen.findByRole('region', {name: 'Tables'}, untilTheTablesTabRenders);
    const quote = await within(tab).findByRole('blockquote', {}, untilTheTablesTabRenders);
    const panels = within(tab).queryAllByRole('navigation');
    return textsIn(tab)
      .filter(text => comesBefore(text, quote))
      .filter(text => not(panels.some(panel => panel.contains(text))))
      .map(text => text.data)
      .filter(words => featureWords.test(words));
  },
  everyBuildsOn: async (): Promise<HTMLElement[]> =>
    screen.findAllByRole('region', buildsOnName, untilTheTablesTabRenders),
  followFromBuildsOn: async (name: string): Promise<void> =>
    userEvent.click(within(await screen.findByRole('region', buildsOnName, untilTheTablesTabRenders))
      .getByRole('link', {name})),
  tabsOpeningInPart: (title: string): boolean =>
    screen.getByRole('region', {name: title}).contains(screen.getByText(tabsOpening)),
  tabsOpeningLeads: (title: string): boolean =>
    (screen.getByText(tabsOpening).compareDocumentPosition(screen.getByRole('heading', {name: title}))
      & Node.DOCUMENT_POSITION_FOLLOWING) === Node.DOCUMENT_POSITION_FOLLOWING,
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine, {}, untilTheTablesTabRenders),
  partsIn: async (group: string): Promise<(string | null)[][]> =>
    within(await screen.findByRole('list', {name: group}, untilTheTablesTabRenders)).getAllByRole('link')
      .map(anchor => [computeAccessibleName(anchor), anchor.getAttribute('href')]),
  titles: (name: string, level?: number): HTMLElement[] => screen.queryAllByRole('heading', {name, level}),
  titlesIn: (page: HTMLElement): (string | null)[] =>
    within(page).getAllByRole('heading', {level: 2}).map(heading => heading.textContent),
  region,
  stillTable: (): Promise<HTMLElement> => region('the still table'),
  stillTableFramedBy: async (exhibit: string): Promise<HTMLElement> =>
    within(await region(exhibit)).getByRole('region', {name: 'the still table'}),
  wordsQuoted: (): HTMLElement[] => within(whatTheTraderTold()).getAllByRole('term'),
  traderSaid: (): HTMLElement => within(whatTheTraderTold()).getByRole('blockquote'),
  needsStated: (): HTMLElement[] => within(whatTheTraderTold()).getAllByRole('definition'),
  whatTheTraderToldShown: (): HTMLElement | null => screen.queryByRole('region', traderToldUs),
  buildsOn: (): HTMLElement => screen.getByRole('region', buildsOnName),
  scriptShown: (part: string): HTMLElement | null => maybe(screen.queryByRole('region', {name: part}))
    .map(shown => within(shown).queryByRole('figure', {name: listingHeadings.script}))
    .orNull(),
  scriptsShown: (): HTMLElement[] => screen.queryAllByRole('figure', {name: listingHeadings.script}),
  findRadios: (name: string): Promise<HTMLElement[]> => screen.findAllByRole('radio', {name, hidden: true}),
  pick: async (...radios: string[]): Promise<void> => {
    for (const name of radios) {
      await userEvent.click(await screen.findByRole('radio', {name}, untilTheTablesTabRenders));
    }
  },
  sketchNamed: (name: string): Promise<HTMLElement> => screen.findByRole('table', {name}, untilTheTablesTabRenders),
  sketchHeaders: async (exhibit: string): Promise<Headers> => headersOf(await sketch(exhibit)),
  sketchCells: async (exhibit: string): Promise<(string | null)[]> =>
    within(await sketch(exhibit)).getAllByRole('cell').map(cell => cell.textContent),
  designHeadings: (): string[] =>
    within(designTable()).getAllByRole('columnheader').map(column => computeAccessibleName(column)),
  choices: (): HTMLElement[] => choicesIn(designTable()),
  lastTitleIn: async (part: string): Promise<string | null> =>
    maybe(within(await screen.findByRole('region', {name: part}, untilTheTablesTabRenders)).getAllByRole('heading').pop())
      .mBind(heading => maybe(heading.textContent)).orNull(),
  lastParagraphIn: async (part: string): Promise<string | null> => {
    const region = within(await screen.findByRole('region', {name: part}, untilTheTablesTabRenders));
    const paragraphs = [...region.getAllByRole('paragraph'), ...region.queryAllByRole('listitem')].sort(inDocumentOrder);
    return maybe(paragraphs.pop()).mBind(paragraph => maybe(paragraph.textContent)).orNull();
  },
  drawnSketch: (name: string): Promise<HTMLElement> => screen.findByRole('region', {name}, untilTheTablesTabRenders),
  sketchColumns: async (exhibit: string): Promise<string[]> =>
    within(await sketch(exhibit)).getAllByRole('columnheader').map(column => computeAccessibleName(column)),
  sayingInTheFigure: async (exhibit: string, words: string): Promise<HTMLElement> =>
    within(within(await region(exhibit)).getByRole('figure')).getByText(words)
};

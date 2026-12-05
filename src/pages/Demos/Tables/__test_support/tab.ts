import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {maybe, not} from '@ryandur/sand';
import {untilTheTablesTabRenders} from './patience';
import {inDocumentOrder} from '@__test_support/reading-order';
import {listingHeadings} from '@pages/Demos/Recipe';

type Headers = {
  readonly columns: HTMLElement[];
  readonly rows: HTMLElement[];
};

const tabsOpening = /^This tab is about how a feature gets built/;

const sizeLine = /^Nine parts, about \d+ minutes\.$/;

const traderToldUs = {name: 'What the trader told us'};
const whatTheTraderTold = (): HTMLElement => screen.getByRole('region', traderToldUs);

const recipe = (part: string): Promise<HTMLElement> =>
  screen.findByRole('region', {name: `build it yourself: ${part}`}, untilTheTablesTabRenders);
const region = (name: string): Promise<HTMLElement> => screen.findByRole('region', {name}, untilTheTablesTabRenders);
const sketch = async (exhibit: string): Promise<HTMLElement> => within(await region(exhibit)).getByRole('table');
const designTable = (): HTMLElement => screen.getByRole('table', {name: 'what we choose for each need'});
const choicesIn = (table: HTMLElement): HTMLElement[] =>
  within(table).getAllByRole('row').slice(1).map(row => within(row).getAllByRole('cell')[0]);
const link = async (name: string | RegExp): Promise<HTMLElement> => {
  const index = await screen.findByRole('navigation', {name: 'Parts'}, untilTheTablesTabRenders);
  const links = await within(await screen.findByRole('region', {name: 'Tables'}, untilTheTablesTabRenders))
    .findAllByRole('link', {name}, untilTheTablesTabRenders);
  const inTheText = links.filter(found => not(index.contains(found)));
  if (not(inTheText.length)) {
    throw new Error(`no link named ${String(name)} outside the parts index`);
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
  recipe,
  features: (): HTMLElement => screen.getByRole('region', {name: 'let’s build this feature'}),
  featureLinks: (): (string | null)[][] =>
    within(screen.getByRole('region', {name: 'let’s build this feature'})).getAllByRole('link')
      .map(anchor => [computeAccessibleName(anchor), anchor.getAttribute('href')]),
  partLink,
  follow: async (name: string): Promise<void> => userEvent.click(await link(name)),
  implementationLink: (): Promise<HTMLElement> => screen.findByRole('link', {name: 'the implementation'}),
  followPart: async (name: string): Promise<void> => userEvent.click(await partLink(name)),
  storyListed: async (name: string): Promise<HTMLElement | null> =>
    within(await screen.findByRole('list', {name: 'Build it, one story to a part'}, untilTheTablesTabRenders))
      .queryByRole('link', {name}),
  place: (): Promise<HTMLElement> => screen.findByText(/part \d+ of \d+/),
  tabsOpening: (): HTMLElement | null => screen.queryByText(tabsOpening),
  tabsOpeningInPart: (title: string): boolean =>
    screen.getByRole('region', {name: title}).contains(screen.getByText(tabsOpening)),
  tabsOpeningLeads: (title: string): boolean =>
    (screen.getByText(tabsOpening).compareDocumentPosition(screen.getByRole('heading', {name: title}))
      & Node.DOCUMENT_POSITION_FOLLOWING) === Node.DOCUMENT_POSITION_FOLLOWING,
  opening: (): Promise<HTMLElement> =>
    screen.findByText(/^A table of live trades is the hardest thing on this site/, {}, untilTheTablesTabRenders),
  size: (): Promise<HTMLElement> => screen.findByText(sizeLine, {}, untilTheTablesTabRenders),
  partsIn: async (group: string): Promise<(string | null)[][]> =>
    within(await screen.findByRole('list', {name: group}, untilTheTablesTabRenders)).getAllByRole('link')
      .map(anchor => [computeAccessibleName(anchor), anchor.getAttribute('href')]),
  minutesOf: async (name: string): Promise<HTMLElement> => {
    const parts = await screen.findByRole('navigation', {name: 'Parts'}, untilTheTablesTabRenders);
    const [entry] = within(parts).getAllByRole('listitem').filter(item => within(item).queryByRole('link', {name}));
    return within(entry).getByRole('time');
  },
  titles: (name: string, level?: number): HTMLElement[] => screen.queryAllByRole('heading', {name, level}),
  titlesIn: (page: HTMLElement): (string | null)[] =>
    within(page).getAllByRole('heading', {level: 2}).map(heading => heading.textContent),
  region,
  stillTable: (): Promise<HTMLElement> => region('the still table'),
  stillTableFramedBy: async (exhibit: string): Promise<HTMLElement> =>
    within(await region(exhibit)).getByRole('region', {name: 'the still table'}),
  tableShown: (name: string): HTMLElement | null => screen.queryByRole('table', {name}),
  wordsQuoted: (): HTMLElement[] => within(whatTheTraderTold()).getAllByRole('term'),
  traderSaid: (): HTMLElement => within(whatTheTraderTold()).getByRole('blockquote'),
  needsStated: (): HTMLElement[] => within(whatTheTraderTold()).getAllByRole('definition'),
  whatTheTraderToldShown: (): HTMLElement | null => screen.queryByRole('region', traderToldUs),
  buildsOn: (): HTMLElement => screen.getByRole('region', {name: 'What this tab builds on'}),
  columnScriptShown: (): HTMLElement | null => maybe(screen.queryByRole('region', {name: 'Move a column'}))
    .map(part => within(part).queryByRole('figure', {name: listingHeadings.script}))
    .orNull(),
  recipeShown: (part: string): HTMLElement | null => screen.queryByRole('region', {name: `build it yourself: ${part}`}),
  frame: (): HTMLElement | null => screen.queryByTitle('the living table, in vanilla'),
  findRadios: (name: string): Promise<HTMLElement[]> => screen.findAllByRole('radio', {name, hidden: true}),
  pick: async (...radios: string[]): Promise<void> => {
    for (const name of radios) {
      await userEvent.click(await screen.findByRole('radio', {name}, untilTheTablesTabRenders));
    }
  },
  columnHeader: (name: string): HTMLElement => screen.getByRole('columnheader', {name}),
  table: (name: string): Headers => headersOf(screen.getByRole('table', {name})),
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
  lastRunIn: async (part: string): Promise<string | null> => {
    const region = within(await screen.findByRole('region', {name: part}, untilTheTablesTabRenders));
    const runs = [...region.getAllByRole('paragraph'), ...region.queryAllByRole('listitem')].sort(inDocumentOrder);
    return maybe(runs.pop()).mBind(run => maybe(run.textContent)).orNull();
  },
  drawnSketch: (name: string): Promise<HTMLElement> => screen.findByRole('region', {name}, untilTheTablesTabRenders),
  sketchColumns: async (exhibit: string): Promise<string[]> =>
    within(await sketch(exhibit)).getAllByRole('columnheader').map(column => computeAccessibleName(column)),
  linksIn: async (part: string, name: string | RegExp): Promise<HTMLElement[]> =>
    within(await recipe(part)).getAllByRole('link', {name}),
  radioIn: async (part: string, name: string): Promise<HTMLElement | null> => within(await recipe(part)).queryByRole('radio', {name}),
  chooseInRecipe: async (part: string, ...dials: string[]): Promise<void> => {
    for (const name of dials) {
      await userEvent.click(within(await recipe(part)).getByRole('radio', {name}));
    }
  },
  linkIn: async (part: string, name: string): Promise<HTMLElement> =>
    within(await recipe(part)).getByRole('link', {name, hidden: true})
};

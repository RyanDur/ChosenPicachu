import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {computeAccessibleName} from 'dom-accessibility-api';
import {empty, maybe, not} from '@ryandur/sand';
import {readingOrder} from '@__test_support/readingOrder';

const sectionNames = ['How we will know it is done', 'What we put in front of the trader'];

const linesIn = (section: HTMLElement): HTMLElement[] => [
  within(section).getByRole('heading', {level: 3}),
  ...within(section).getAllByRole('paragraph')
].sort(readingOrder.compare);

const textOf = (line: HTMLElement): string => line.textContent;

const lastDescendantOf = (element: Element): Element =>
  maybe(element.lastElementChild).map(lastDescendantOf).orElse(element);

const linesOf = (section: HTMLElement): string[] => linesIn(section).map(textOf);

export const partStory = {
  cardOf: (story: string): Promise<HTMLElement> => screen.findByRole('region', {name: story}),
  pressOn: async (card: HTMLElement): Promise<void> =>
    userEvent.click(within(card).getByRole('heading', {level: 3})),
  card: async (story: string): Promise<string[]> => linesOf(await screen.findByRole('region', {name: story})),
  firstHeadingsOf: async (part: string): Promise<string[]> =>
    within(await screen.findByRole('region', {name: part})).getAllByRole('heading').slice(0, 2).map(textOf),
  timesSaid: async (words: string): Promise<number> => (await screen.findAllByText(words)).length,
  firstUnderTheHead: async (part: string): Promise<string> => {
    const partRegion = await screen.findByRole('region', {name: part});
    const partHead = within(partRegion).getByRole('heading', {level: 2, name: part}).closest('header');
    const [first] = [
      ...within(partRegion).getAllByRole('region'),
      ...within(partRegion).getAllByRole('paragraph'),
      ...within(partRegion).getAllByRole('heading')
    ].filter(shown => not(maybe(partHead).map(head => head.contains(shown)).orElse(false))).sort(readingOrder.compare);
    return maybe(computeAccessibleName(first), name => not(empty(name))).orElse(textOf(first));
  },
  howWeWillKnow: async (): Promise<string[]> => {
    const section = await screen.findByRole('region', {name: 'How we will know it is done'});
    const examples = within(section).getByRole('list');
    return [...linesIn(section).filter(line => not(examples.contains(line))), examples]
      .sort(readingOrder.compare)
      .map(part => part === examples ? 'the examples' : textOf(part));
  },
  tabOn: (): Promise<void> => userEvent.tab(),
  linkInTheExamples: async (link: string): Promise<HTMLElement> => within(
    await screen.findByRole('region', {name: 'How we will know it is done'})).getByRole('link', {name: link}),
  followFromTheExamples: async (link: string): Promise<void> => userEvent.click(within(
    await screen.findByRole('region', {name: 'How we will know it is done'})).getByRole('link', {name: link})),
  saidOutsideTheExamples: async (words: RegExp): Promise<HTMLElement[]> => {
    const examples = await screen.findByRole('region', {name: 'How we will know it is done'});
    return screen.getAllByText(words).filter(said => not(examples.contains(said)));
  },
  examples: async (): Promise<string[][]> =>
    within(await screen.findByRole('region', {name: 'How we will know it is done'})).getAllByRole('listitem')
      .map(example => within(example).getAllByRole('paragraph').map(textOf)),
  lastBeforeTheFoot: async (part: string): Promise<string> => {
    const partFoot = within(await screen.findByRole('region', {name: part}))
      .getByRole('navigation', {name: 'Parts, in order'});
    return maybe(partFoot.previousElementSibling)
      .map(lastDescendantOf)
      .mBind(last => maybe(last.closest('section')))
      .map(section => computeAccessibleName(section))
      .orElse('nothing before the part’s foot');
  },
  whatWePutInFrontOfTheTrader: async (): Promise<string[]> =>
    linesOf(await screen.findByRole('region', {name: 'What we put in front of the trader'})),
  inOrderAround: async (exhibit: string, story: string): Promise<string[]> =>
    [
      await screen.findByRole('region', {name: exhibit}),
      ...[story, ...sectionNames].map(name => screen.getByRole('region', {name}))
    ]
      .sort(readingOrder.compare)
      .map(region => computeAccessibleName(region))
};

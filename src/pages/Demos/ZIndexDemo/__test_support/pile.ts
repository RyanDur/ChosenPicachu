import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {not} from '@ryandur/sand';
import {exhibitSamples} from '@pages/Demos/__test_support';

type Card = 'First' | 'Second' | 'Third';
type Way = 'up' | 'down';
type Step = '1 · Block' | '2 · Inline' | '3 · Overlap' | '4 · Z-index';

const exhibit = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The pile'});

const arrow = async (named: Card, way: Way): Promise<HTMLElement> =>
  within(await exhibit()).getByRole('button', {name: `Move the ${named} line ${way}`});

const step = async (named: Step): Promise<HTMLElement> =>
  within(within(await exhibit()).getByRole('group', {name: 'Step'})).getByRole('radio', {name: named});

const zIndexFor = async (named: Card | 'None'): Promise<HTMLElement> =>
  within(within(await exhibit()).getByRole('group', {name: 'Give a z-index to'})).getByRole('radio', {name: named});

const card = (raised: HTMLElement, name: string): HTMLElement => within(raised).getByRole('radio', {name});

const arrowsOffAt = async (named: Step): Promise<string[]> => {
  await userEvent.click(await step(named));
  const pile = within(await exhibit());
  return ['Move the First line down', 'Move the Second line up', 'Move the Second line down', 'Move the Third line up']
    .filter(name => not(pile.queryAllByRole('button', {name}).some(button => button.matches(':enabled'))))
    .map(name => `${named}: ${name}`);
};

export const stackingPile = {
  arrowsOffAt,
  findCardRaised: (): Promise<HTMLElement> => screen.findByRole('group', {name: 'card raised'}),
  card,
  arrow,
  step,
  stepsTo: async (named: Step): Promise<void> => userEvent.click(await step(named)),
  movesTheLineOf: async (named: Card, way: Way): Promise<void> => userEvent.click(await arrow(named, way)),
  movesByKeyboard: async (named: Card, way: Way): Promise<void> => {
    (await arrow(named, way)).focus();
    await userEvent.keyboard('{Enter}');
  },
  givesAZIndexTo: async (named: Card | 'None'): Promise<void> => userEvent.click(await zIndexFor(named)),
  givesAZIndexByKeyboardTo: async (named: Card): Promise<void> => {
    const pills = within(await exhibit()).getByRole('group', {name: 'Give a z-index to'});
    within(pills).getByRole('radio', {name: 'None'}).focus();
    const pressesTo = within(pills).getAllByRole('radio').indexOf(await zIndexFor(named));
    await userEvent.keyboard('{ArrowRight}'.repeat(pressesTo));
  },
  cardsDrawn: async (): Promise<string[]> =>
    within(within(await exhibit()).getByRole('region', {name: /^What the browser draws/})).getAllByText(/^(First|Second|Third)$/)
      .map(({textContent}) => textContent),
  verdict: async (): Promise<string> => within(await exhibit()).getByRole('status').textContent,
  hint: async (): Promise<string> => within(await exhibit()).getByText(/^Move a line up or down/).textContent,
  markupIn: exhibitSamples.html,
  styleSheetIn: exhibitSamples.css,
  markedIn: (pile: HTMLElement): string[] =>
    within(pile).queryAllByRole('mark').map(({textContent}) => textContent.trim()),
  raise: async (raised: HTMLElement, name: string): Promise<void> => userEvent.click(card(raised, name))
};

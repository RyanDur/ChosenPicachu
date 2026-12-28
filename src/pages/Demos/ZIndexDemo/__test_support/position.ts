import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitSamples} from '@pages/Demos/__test_support';
import {tabbing} from '@pages/Demos/__test_support/tabTo';

type Position = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
type ParentPillWords = 'position: relative' | 'not positioned';

const pillsOf = (name: string): HTMLElement => screen.getByRole('group', {name});

const exhibit = (): HTMLElement => screen.getByRole('region', {name: 'Where Second goes'});

export const positionExhibit = {
  choose: async (position: Position): Promise<void> =>
    userEvent.click(within(pillsOf('Second’s position is')).getByRole('radio', {name: position})),
  stepsByKeyboard: async (presses: number): Promise<void> => {
    within(pillsOf('Second’s position is')).getByRole('radio', {name: 'static'}).focus();
    await userEvent.keyboard('{ArrowRight}'.repeat(presses));
  },
  tabsToTheLittlePage: async (): Promise<void> => tabbing.to(within(exhibit()).getByRole('region', {name: 'The little page'})),
  littlePage: (): HTMLElement => within(exhibit()).getByRole('region', {name: 'The little page'}),
  pill: (position: Position): HTMLElement =>
    within(pillsOf('Second’s position is')).getByRole('radio', {name: position}),
  chooseParent: async (parentPillWords: ParentPillWords): Promise<void> =>
    userEvent.click(within(pillsOf('And its parent is')).getByRole('radio', {name: parentPillWords})),
  parentPill: (parentPillWords: ParentPillWords): HTMLElement =>
    within(pillsOf('And its parent is')).getByRole('radio', {name: parentPillWords}),
  measuredFrom: (): HTMLElement => screen.getByRole('status', {name: 'Measured from:'}),
  whereSecondWent: (): HTMLElement => screen.getByRole('status', {name: 'where Second went'}),
  parentPills: (): HTMLElement => pillsOf('And its parent is'),
  queryParentPills: (): HTMLElement | null => screen.queryByRole('group', {name: 'And its parent is'}),
  htmlSamples: (): HTMLElement[] => exhibitSamples.html(exhibit()),
  cssSamples: (): HTMLElement[] => exhibitSamples.css(exhibit()),
  markedWords: (): string[] => exhibitSamples.markedWords(exhibitSamples.marksIn(
    [exhibitSamples.html(exhibit())[0], exhibitSamples.css(exhibit())[0]]))
};

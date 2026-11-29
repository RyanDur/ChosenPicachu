import type {Page} from '@playwright/test';
import {markedRulesIn, onTopWhereTheListMeetsCardB, type OnTop} from './nesting';
import {pillSwitch} from './pills';

export type Worn = 'nothing' | 'z-index: 1' | 'opacity: 0.9' | 'transform: rotate(-1deg)' | 'isolation: isolate';

export const whatCardAWears = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'What card A wears', exact: true});
  const drawing = exhibit.getByRole('region', {name: 'What the browser draws'});
  const wears = pillSwitch(page, 'Card A wears');
  const css = exhibit.getByRole('figure').filter({hasText: /^CSS/});
  return {
    wears: (worn: Worn): Promise<void> => wears.choose(worn),
    choices: (): Promise<string[]> => wears.names(),
    chosen: (): Promise<string> => wears.chosen(),
    onTopWhereTheListMeetsCardB: (): Promise<OnTop> => onTopWhereTheListMeetsCardB(drawing),
    cardA: drawing.getByText(/^Card A ·/),
    markedRules: (): Promise<string[]> => markedRulesIn(css),
    whereWeMeetIt: exhibit.getByRole('definition'),
    verdict: exhibit.getByRole('status', {name: 'what the browser drew'})
  };
};

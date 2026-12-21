import type {Page} from '@playwright/test';
import {drawingReads, type Pressed} from './drawing-reads';
import {pillSwitch} from './pills';

export type Worn = 'nothing' | 'z-index: 1' | 'opacity: 0.9' | 'transform: rotate(-1deg)' | 'isolation: isolate';

export const whatCardAWears = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'What card A wears', exact: true});
  const drawing = exhibit.getByRole('region', {name: 'What the browser draws'});
  const wears = pillSwitch(page, 'Card A wears');
  return {
    wears: (worn: Worn): Promise<void> => wears.choose(worn),
    chosen: (): Promise<string> => wears.chosen(),
    takesAPressWhereTheyMeet: (pressed: Pressed) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereTheyMeet(drawing, pressed),
    cardA: drawing.getByText(/^Card A ·/),
    verdict: exhibit.getByRole('status', {name: 'what the browser drew'})
  };
};

import type {Page} from '@playwright/test';
import {drawingReads, type Pressed} from './drawingReads';
import {pillSwitch} from './pillSwitch';

export type ContextTrigger = 'nothing' | 'z-index: 1' | 'opacity: 0.9' | 'transform: rotate(-1deg)' | 'isolation: isolate';

export const contextTriggersExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'What card A wears', exact: true});
  const drawing = exhibit.getByRole('region', {name: 'What the browser draws'});
  const wears = pillSwitch(page, 'Card A wears');
  return {
    wears: (trigger: ContextTrigger): Promise<void> => wears.choose(trigger),
    chosen: (): Promise<string> => wears.chosen(),
    takesAPressWhereTheyMeet: (pressed: Pressed) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereTheyMeet(drawing, pressed)
  };
};

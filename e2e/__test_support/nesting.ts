import type {Locator, Page} from '@playwright/test';
import {drawingReads, type Pressed} from './drawing-reads';
import {pillSwitch} from './pills';

export type NestingStep = '1 · The page' | '2 · A context inside' | '3 · The list inside' | '4 · The list outside';

export const nestingExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'A context inside a context', exact: true});
  const drawing = exhibit.getByRole('region', {name: 'What the browser draws'});
  const steps = pillSwitch(page, 'Step');
  return {
    stepsTo: (step: NestingStep): Promise<void> => steps.choose(step),
    step: (step: NestingStep): Locator => steps.pill(step),
    takesAPressWhereTheyMeet: (pressed: Pressed) => (): Promise<boolean> =>
      drawingReads.takesAPressWhereTheyMeet(drawing, pressed),
    verdict: exhibit.getByRole('status', {name: 'what the browser drew'})
  };
};

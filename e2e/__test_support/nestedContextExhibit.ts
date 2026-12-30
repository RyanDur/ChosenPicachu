import type {Page} from '@playwright/test';
import {drawingOverlap, type OverlappedBox} from './drawingOverlap';
import {pillSwitch} from './pillSwitch';

export type NestingStep = '1 · The page' | '2 · A context inside' | '3 · The list inside' | '4 · The list outside';

export const nestedContextExhibit = (page: Page) => {
  const exhibit = page.getByRole('region', {name: 'A context inside a context', exact: true});
  const drawing = exhibit.getByRole('region', {name: 'What the browser draws'});
  const steps = pillSwitch(page, 'Step');
  return {
    stepsTo: (step: NestingStep): Promise<void> => steps.choose(step),
    takesAPressWhereTheyMeet: (pressed: OverlappedBox) => (): Promise<boolean> =>
      drawingOverlap.takesAPressWhereTheyMeet(drawing, pressed),
    verdict: exhibit.getByRole('status', {name: 'what the browser drew'})
  };
};

import type {Locator} from '@playwright/test';
import {boxOf} from './box';

export type Pressed = 'the list' | 'card B';

const aPressLandsWithin = 1_000;

const middleOfTheOverlap = (start: number, length: number, otherStart: number, otherLength: number): number =>
  (Math.max(start, otherStart) + Math.min(start + length, otherStart + otherLength)) / 2;

const landsWhereTheyMeet = async (drawing: Locator, pressed: Pressed): Promise<boolean> => {
  const drawn: Record<Pressed, Locator> = {
    'the list': drawing.getByRole('list'),
    'card B': drawing.getByText('Card B · z-index: 1', {exact: true})
  };
  const [list, cardB, pressedBox] = [await boxOf(drawn['the list']), await boxOf(drawn['card B']), await boxOf(drawn[pressed])];
  const position = {
    x: middleOfTheOverlap(list.x, list.width, cardB.x, cardB.width) - pressedBox.x,
    y: middleOfTheOverlap(list.y, list.height, cardB.y, cardB.height) - pressedBox.y
  };
  return drawn[pressed].click({trial: true, position, timeout: aPressLandsWithin}).then(() => true);
};

// expect.poll asks no more once a read throws, so a part that isn't drawn yet answers false
const takesAPressWhereTheyMeet = (drawing: Locator, pressed: Pressed): Promise<boolean> =>
  landsWhereTheyMeet(drawing, pressed).catch(() => false);

export const drawingReads = {takesAPressWhereTheyMeet};

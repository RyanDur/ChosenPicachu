import type {Locator} from '@playwright/test';
import {boxOf, type Box} from './box';

export type Pressed = 'the list' | 'card B';

const aPressLandsWithin = 1_000;

const middleOfTheOverlap = (boxes: Box[]): {x: number; y: number} => {
  const left = Math.max(...boxes.map(({x}) => x));
  const right = Math.min(...boxes.map(({x, width}) => x + width));
  const top = Math.max(...boxes.map(({y}) => y));
  const bottom = Math.min(...boxes.map(({y, height}) => y + height));
  if (left >= right || top >= bottom) throw new Error('the boxes never meet');
  return {x: (left + right) / 2, y: (top + bottom) / 2};
};

const whereTheyMeetOn = async (pressed: Locator, meeting: Locator[]): Promise<{x: number; y: number}> => {
  const middle = middleOfTheOverlap(await Promise.all(meeting.map(drawn => boxOf(drawn))));
  const {x, y} = await boxOf(pressed);
  return {x: middle.x - x, y: middle.y - y};
};

// a trial click that something covers scrolls and tries again, which can slide the target out from under it
const landsInPlace = async (pressed: Locator, meeting: Locator[]): Promise<boolean> => {
  const position = await whereTheyMeetOn(pressed, meeting);
  await pressed.click({trial: true, position, timeout: aPressLandsWithin});
  const after = await whereTheyMeetOn(pressed, meeting);
  return Math.abs(after.x - position.x) <= 1 && Math.abs(after.y - position.y) <= 1;
};

// expect.poll asks no more once a read throws, so a part that isn't drawn yet answers false
const takesAPressWhereAllMeet = (pressed: Locator, meeting: Locator[]): Promise<boolean> =>
  landsInPlace(pressed, meeting).catch(() => false);

const takesAPressWhereTheyMeet = (drawing: Locator, pressed: Pressed): Promise<boolean> => {
  const drawn: Record<Pressed, Locator> = {
    'the list': drawing.getByRole('list'),
    'card B': drawing.getByText('Card B · z-index: 1', {exact: true})
  };
  return takesAPressWhereAllMeet(drawn[pressed], Object.values(drawn));
};

export const drawingReads = {middleOfTheOverlap, takesAPressWhereAllMeet, takesAPressWhereTheyMeet};

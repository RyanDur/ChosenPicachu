import {errors, type Locator} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';
import type {Box} from './box';
import {twoFramesLater} from './scrolling';

export type Pressed = 'the list' | 'card B';

const aPressLandsWithin = 1_000;

type Point = {x: number; y: number};

const overlapOf = (boxes: Box[]): Box => {
  const x = Math.max(...boxes.map(box => box.x));
  const y = Math.max(...boxes.map(box => box.y));
  return {
    x, y,
    width: Math.min(...boxes.map(box => box.x + box.width)) - x,
    height: Math.min(...boxes.map(box => box.y + box.height)) - y
  };
};

const middleOfTheOverlap = (boxes: Box[]): Point => {
  const {x, y, width, height} = overlapOf(boxes);
  if (width <= 0 || height <= 0) throw new Error('the boxes never meet');
  return {x: x + width / 2, y: y + height / 2};
};

const boxesOnceAllDrawn = async (drawn: Locator[]): Promise<Box[]> => {
  const boxes = await Promise.all(drawn.map(part => part.boundingBox()));
  const found = boxes.flatMap(box => maybe(box).map(seen => [seen]).orElse([]));
  return found.length === drawn.length ? found : [];
};

const readings = 60;

const whereTheyMeetOn = async (pressed: Locator, meeting: Locator[], reading = 1): Promise<Point | 'not drawn yet'> => {
  const [on, ...boxes] = await boxesOnceAllDrawn([pressed, ...meeting]);
  if (boxes.length === 0) return 'not drawn yet';
  const {width, height} = overlapOf(boxes);
  if (reading < readings && (width <= 0 || height <= 0)) {
    await twoFramesLater(pressed.page());
    return whereTheyMeetOn(pressed, meeting, reading + 1);
  }
  const middle = middleOfTheOverlap(boxes);
  return {x: middle.x - on.x, y: middle.y - on.y};
};

const landsOn = (pressed: Locator, position: Point): Promise<boolean> =>
  pressed.click({trial: true, position, timeout: aPressLandsWithin}).then(() => true, (missed: unknown) => {
    if (missed instanceof errors.TimeoutError) return false;
    throw missed;
  });

// a trial click that something covers scrolls and tries again, which can slide the target out from under it
const takesAPressWhereAllMeet = async (pressed: Locator, meeting: Locator[]): Promise<boolean> => {
  const position = await whereTheyMeetOn(pressed, meeting);
  if (position === 'not drawn yet' || not(await landsOn(pressed, position))) return false;
  const after = await whereTheyMeetOn(pressed, meeting);
  return after !== 'not drawn yet' && Math.abs(after.x - position.x) <= 1 && Math.abs(after.y - position.y) <= 1;
};

const takesAPressWhereTheyMeet = (drawing: Locator, pressed: Pressed): Promise<boolean> => {
  const drawn: Record<Pressed, Locator> = {
    'the list': drawing.getByRole('list'),
    'card B': drawing.getByText('Card B · z-index: 1', {exact: true})
  };
  return takesAPressWhereAllMeet(drawn[pressed], Object.values(drawn));
};

export const drawingReads = {boxesOnceAllDrawn, middleOfTheOverlap, takesAPressWhereAllMeet, takesAPressWhereTheyMeet};

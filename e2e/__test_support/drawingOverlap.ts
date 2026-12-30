import type {Locator} from '@playwright/test';
import {maybe, not} from '@ryandur/sand';
import type {Box} from './box';
import {dragReadings} from './dragReadings';
import {endsInTime} from './endsInTime';
import {middleOf} from './middleOf';
import {assertionPatience} from './patience';
import type {Point} from './point';
import {paintWait} from './paintWait';
import {siteFrame} from './siteFrame';

export type OverlappedBox = 'the list' | 'card B';

const pressPatienceMilliseconds = 1_000;

const overlapOf = (boxes: Box[]): Box => {
  const x = Math.max(...boxes.map(box => box.x));
  const y = Math.max(...boxes.map(box => box.y));
  return {
    x, y,
    width: Math.min(...boxes.map(box => box.x + box.width)) - x,
    height: Math.min(...boxes.map(box => box.y + box.height)) - y
  };
};

const meet = (boxes: Box[]): boolean => {
  const {width, height} = overlapOf(boxes);
  return width > 0 && height > 0;
};

const middleOfTheOverlap = (boxes: Box[]): Point => {
  if (not(meet(boxes))) throw new Error('the boxes never meet');
  return middleOf(overlapOf(boxes));
};

const boxesOnceAllDrawn = async (drawn: Locator[]): Promise<Box[]> => {
  const boxes = await Promise.all(drawn.map(part => part.boundingBox()));
  const found = boxes.flatMap(box => maybe(box).map(seen => [seen]).orElse([]));
  return found.length === drawn.length ? found : [];
};

const beforeThePollGivesUp = (): number => Date.now() + assertionPatience - pressPatienceMilliseconds;

const meetingPoint = async (
  pressed: Locator, meeting: Locator[], giveUpAt = beforeThePollGivesUp()
): Promise<Point | 'not drawn yet'> => {
  const [on, ...boxes] = await boxesOnceAllDrawn([pressed, ...meeting]);
  if (boxes.length === 0) return 'not drawn yet';
  if (Date.now() < giveUpAt && not(meet(boxes))) {
    await paintWait.twoFrames(pressed.page());
    return meetingPoint(pressed, meeting, giveUpAt);
  }
  const middle = middleOfTheOverlap(boxes);
  return {x: middle.x - on.x, y: middle.y - on.y};
};

const landsOn = (pressed: Locator, position: Point): Promise<boolean> =>
  endsInTime(pressed.click({trial: true, position, timeout: pressPatienceMilliseconds}));

// a trial click that something covers scrolls and tries again, which can slide the target out from under it; it
// leaves a box that is only partly in view where it is, so its first try can press below the window
const takesAPressWhereAllMeet = async (
  pressed: Locator, meeting: Locator[], centered = pressed
): Promise<boolean> => {
  await siteFrame(pressed.page()).hydrated();
  await dragReadings.centeredInView(centered);
  const position = await meetingPoint(pressed, meeting);
  if (position === 'not drawn yet' || not(await landsOn(pressed, position))) return false;
  const after = await meetingPoint(pressed, meeting);
  return after !== 'not drawn yet' && Math.abs(after.x - position.x) <= 1 && Math.abs(after.y - position.y) <= 1;
};

const takesAPressWhereTheyMeet = (drawing: Locator, pressed: OverlappedBox): Promise<boolean> => {
  const drawn: Record<OverlappedBox, Locator> = {
    'the list': drawing.getByRole('list'),
    'card B': drawing.getByText('Card B · z-index: 1', {exact: true})
  };
  return takesAPressWhereAllMeet(drawn[pressed], Object.values(drawn));
};

export const drawingOverlap = {
  boxesOnceAllDrawn, meet, middleOf: middleOfTheOverlap, takesAPressWhereAllMeet, takesAPressWhereTheyMeet
};

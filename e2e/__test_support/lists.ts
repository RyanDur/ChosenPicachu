import type {Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {boxOf} from './box';
import {pointerCarry} from './pointer-carry';
import {fingertipMiss} from './finger';
import {assertionPatience} from './patience';
import {nudgeUntilADragoverIsHeard} from './dragover-heard';
import {carryUntilTheOrderChanges} from './carryUntilTheOrderChanges';
import type {Point} from './point';
import {middleOf} from './middleOf';
import {slideClasses} from '../../src/pages/Demos/DragAndDrop/slide-classes';

const holdsASlidingItem = `:has(.${slideClasses.first}, .${slideClasses.again})`;

type Carried = {
  readonly carryOnTo: (onto: string) => Promise<void>;
  readonly drop: () => Promise<void>;
  readonly letGoInTheGap: () => Promise<void>;
  readonly letGoAwayFromTheList: () => Promise<void>;
};

type Pressed = {
  readonly takenOverByTheBrowser: () => Promise<void>;
};

export const sortableList = (page: Page) => {
  const list = page.getByRole('list', {name: 'sortable list'}).first();
  const items = list.getByRole('listitem');
  const gripNamed = (item: string): Locator => page.getByRole('button', {name: `grip for ${item}`});
  const seatOf = (item: string): Locator => items.filter({has: gripNamed(item)});
  const gripFor = (item: string): Locator =>
    seatOf(item).getByRole('button', {name: `grip for ${item}`, disabled: false});
  const pressable = async (grip: Locator): Promise<Locator> => {
    await grip.waitFor({timeout: assertionPatience});
    return grip;
  };
  const middleInView = async (target: Locator): Promise<Point> => {
    await list.scrollIntoViewIfNeeded();
    return middleOf(await boxOf(target, 'the list never stood'));
  };
  // the middle of a seat is where the list decides whether a carried item has passed it, and engines round it either
  // way
  const pastTheMiddleOf = async (target: Locator, from: Point): Promise<Point> => {
    const middle = await middleInView(target);
    const box = await boxOf(target, 'the list never stood');
    const along = (start: number, size: number, coming: number, center: number): number =>
      start + size * (coming < center ? 0.8 : 0.2);
    return Math.abs(middle.x - from.x) > Math.abs(middle.y - from.y)
      ? {x: along(box.x, box.width, from.x, middle.x), y: middle.y}
      : {x: middle.x, y: along(box.y, box.height, from.y, middle.y)};
  };
  const listenForTheDragEnd = (): Promise<void> => page.evaluate(() => {
    Reflect.set(window, 'heardTheDragEnd', false);
    document.addEventListener('dragend', () => Reflect.set(window, 'heardTheDragEnd', true), {once: true});
  });
  const letGoUntilTheDragEnds = async (): Promise<void> => {
    await page.mouse.up();
    await page.waitForFunction(() => Reflect.get(window, 'heardTheDragEnd') === true, undefined,
      {timeout: assertionPatience});
  };
  const carryAcross = async (item: string, neighbor: string): Promise<void> => {
    const from = await middleInView(await pressable(gripFor(item)));
    const past = await pastTheMiddleOf(seatOf(neighbor), from);
    await listenForTheDragEnd();
    await carryUntilTheOrderChanges(page, from, past, () => items.allInnerTexts());
  };
  return {
    items,
    seats: (): Promise<string[]> => items.allInnerTexts(),
    item: seatOf,
    grip: gripNamed,
    moveReport: page.getByRole('status', {name: 'move report'}),
    heard: page.getByRole('status', {name: 'What a screen reader hears', exact: true}),
    atRest: (): Promise<boolean> => list.evaluate((holder, sliding) => !holder.matches(sliding), holdsASlidingItem),
    stepByKey: async (item: string, key: 'ArrowLeft' | 'ArrowRight'): Promise<void> => {
      await (await pressable(gripFor(item))).focus();
      await page.keyboard.press(key);
    },
    pressBesideAGripAndDropOnItsNeighbor: async (): Promise<void> => {
      const grip = await pressable(items.first().getByRole('button', {name: /^grip for/, disabled: false}));
      const box = await boxOf(grip, 'the grip never stood');
      await grip.dragTo(items.nth(1),
        {force: true, sourcePosition: {x: box.width / 2 + fingertipMiss, y: box.height / 2}});
    },
    pressOnItsLetterAndPullOnto: async (item: string, onto: string): Promise<void> => {
      const from = await middleInView(seatOf(item).getByText(item, {exact: true}));
      const to = middleOf(await boxOf(seatOf(onto), 'the list never stood'));
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, {steps: 12});
      // WebKit drops nothing without a dragover at the target, so the pointer nudges there as a carry does, and a
      // lift that did start would be heard by the list before the let go.
      for (const nudge of [1, 0, 1, 0]) await page.mouse.move(to.x, to.y + nudge);
      await page.mouse.up();
    },
    letGoTheMomentItCrosses: async (item: string, neighbor: string): Promise<void> => {
      await carryAcross(item, neighbor);
      await letGoUntilTheDragEnds();
    },
    carry: async (item: string, onto: string): Promise<Carried> => {
      const from = await middleInView(await pressable(gripFor(item)));
      const to = await pastTheMiddleOf(seatOf(onto), from);
      await listenForTheDragEnd();
      await pointerCarry(page, from, to);
      // CI's WebKit log showed a move onto an element the eager list has just put under the pointer fires dragenter
      // and no dragover. The nudges go across the carry, not along it: along it, an aim that lands a pixel inside the
      // edge of the item's letter crosses that edge on every nudge, and each crossing is a dragenter again.
      const acrossTheCarry = (nudge: number): Point =>
        Math.abs(to.x - from.x) > Math.abs(to.y - from.y) ? {x: to.x, y: to.y + nudge} : {x: to.x + nudge, y: to.y};
      await nudgeUntilADragoverIsHeard(page, list, 'within', [1, 0, 1, 0, 1, 0, 1, 0].map(acrossTheCarry));
      let pointer = acrossTheCarry(1);
      return {
        carryOnTo: async (next: string): Promise<void> => {
          const there = await pastTheMiddleOf(seatOf(next), pointer);
          await page.mouse.move(there.x, there.y, {steps: 12});
          pointer = there;
        },
        drop: letGoUntilTheDragEnds,
        letGoInTheGap: async (): Promise<void> => {
          const first = await boxOf(items.first(), 'the first item never stood');
          const second = await boxOf(items.nth(1), 'the second item never stood');
          const gap = {x: (first.x + first.width + second.x) / 2, y: first.y + first.height / 2};
          await page.mouse.move(gap.x, gap.y, {steps: 12});
          await nudgeUntilADragoverIsHeard(page, list, 'at itself',
            [0, 1, 0, 1, 0, 1, 0, 1].map(nudge => ({x: gap.x, y: gap.y + nudge})));
          await letGoUntilTheDragEnds();
        },
        letGoAwayFromTheList: async (): Promise<void> => {
          const box = await boxOf(list, 'the list never stood');
          const listBottom = box.y + box.height;
          const roomAbove = box.y;
          const roomBelow = maybe(page.viewportSize()).map(({height}) => height).orElse(listBottom) - listBottom;
          const middleOfTheWiderRoom = roomBelow > roomAbove ? listBottom + roomBelow / 2 : roomAbove / 2;
          await page.mouse.move(pointer.x, middleOfTheWiderRoom, {steps: 12});
          await letGoUntilTheDragEnds();
        }
      };
    },
    fingerOnTheGrip: async (item: string): Promise<Pressed> => {
      const devtools = await page.context().newCDPSession(page);
      const pressed = await middleInView(await pressable(gripFor(item)));
      await devtools.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [pressed]});
      return {
        takenOverByTheBrowser: async (): Promise<void> => {
          await devtools.send('Input.dispatchTouchEvent', {type: 'touchCancel', touchPoints: []});
        }
      };
    }
  };
};

import type {FrameLocator, Locator, Page} from '@playwright/test';
import {boxOf} from './box';
import {dragReadings} from './dragReadings';
import {middleOf} from './middleOf';
import {mouseCarry} from './mouseCarry';
import type {Point} from './point';
import {siteFrame} from './siteFrame';

export const resizeHandles = (page: Page, holder: Locator | FrameLocator) => {
  const resizeHandle = (name: string): Locator => holder.getByRole('button', {name: new RegExp(`^resize ${name}`)});
  const centerOfHandle = async (name: string): Promise<Point> => {
    await siteFrame(page).hydrated();
    await resizeHandle(name).scrollIntoViewIfNeeded();
    return middleOf(await boxOf(resizeHandle(name)));
  };

  const focusHandle = async (name: string): Promise<void> => {
    await siteFrame(page).hydrated();
    await resizeHandle(name).focus();
  };

  const fingerOnHandle = async (name: string, finger: number): Promise<{
    carryTo: (by: number) => Promise<void>;
    lift: () => Promise<void>;
    cancel: () => Promise<void>;
  }> => {
    const devtools = await page.context().newCDPSession(page);
    const middle = await centerOfHandle(name);
    const touch = async (type: 'touchStart' | 'touchMove', x: number): Promise<void> => {
      await devtools.send('Input.dispatchTouchEvent', {type, touchPoints: [{x, y: middle.y, id: finger}]});
    };
    const ended = async (type: 'touchEnd' | 'touchCancel'): Promise<void> => {
      await devtools.send('Input.dispatchTouchEvent', {type, touchPoints: []});
    };
    await touch('touchStart', middle.x);
    return {
      carryTo: async by => {
        for (let step = 1; step <= 8; step++) {
          await touch('touchMove', middle.x + by * step / 8);
        }
      },
      lift: () => ended('touchEnd'),
      cancel: () => ended('touchCancel')
    };
  };
  return {
    resizeHandle,
    focusHandle,
    holdHandle: async (
      name: string
    ): Promise<{
      carryTo: (by: number) => Promise<void>;
      carryHome: () => Promise<void>;
      letGo: () => Promise<void>;
    }> => {
      const middle = await centerOfHandle(name);
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down();
      return {
        carryTo: by => page.mouse.move(middle.x + by, middle.y, {steps: 8}),
        carryHome: () => page.mouse.move(middle.x, middle.y, {steps: 8}),
        letGo: () => page.mouse.up()
      };
    },
    fingerCanceledOnHandle: async (name: string, by: number): Promise<void> => {
      const finger = await fingerOnHandle(name, 0);
      await finger.carryTo(by);
      await finger.cancel();
    },
    fingerOnHandle,
    hoverAcrossHandle: async (name: string, by: number): Promise<void> => {
      const middle = await centerOfHandle(name);
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.move(middle.x + by, middle.y, {steps: 8});
    },
    narrowByKeys: async (name: string, presses: number): Promise<void> => {
      await focusHandle(name);
      for (let press = 0; press < presses; press++) {
        await page.keyboard.press('ArrowLeft');
      }
    },
    pressBesideEdgeAndDrag: async (name: string, {besideBy, by}: {besideBy: number; by: number}): Promise<void> => {
      const handle = resizeHandle(name);
      await handle.scrollIntoViewIfNeeded();
      const middle = middleOf(await boxOf(handle));
      const pressed = {...middle, x: middle.x - besideBy};
      await mouseCarry.drag(page, pressed, {...pressed, x: pressed.x + by});
    },
    dragEdge: async (name: string, {by, moves}: {by: number; moves: number}): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReadings.centeredInView(resizeHandle(name));
      const middle = middleOf(await boxOf(resizeHandle(name)));
      const screenWidth = page.viewportSize()?.width ?? Infinity;
      const released = Math.min(Math.max(middle.x + by, 1), screenWidth - 1);
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down();
      await page.mouse.move(released, middle.y, {steps: moves});
      await page.mouse.up();
    },
    announcedShare: async (name: string): Promise<number> => {
      await siteFrame(page).hydrated();
      await resizeHandle(name).and(holder.getByRole('button', {name: /, \d+%$/})).waitFor({state: 'attached'});
      const label = await resizeHandle(name).getAttribute('aria-label') ?? '';
      const share = /, (\d+)%$/.exec(label)?.[1] ?? '';
      if (share === '') throw new Error(`the handle "${label}" names no share`);
      return Number(share);
    },
    dragFromWhereHeadersMeet: async (column: string, by: number): Promise<void> => {
      const handle = resizeHandle(column);
      await handle.scrollIntoViewIfNeeded();
      const box = await boxOf(handle);
      const pressed = {...middleOf(box), x: box.x + box.width - 1};
      await mouseCarry.drag(page, pressed, {...pressed, x: pressed.x + by});
    }
  };
};

import type {FrameLocator, Locator, Page} from '@playwright/test';
import {type Box, boxOf} from './box';
import {dragReadings} from './dragReadings';
import {middleOf} from './middleOf';
import {type Hold, mouseCarry} from './mouseCarry';
import type {Point} from './point';
import {resizeHandles} from './resizeHandles';
import {siteFrame} from './siteFrame';
import {waitUntilSteady} from './waitUntilSteady';

const farSideOf = ({x, y, width, height}: Box): Point => ({x: x + width - 2, y: y + height / 2});

const pressedOnName = async (header: Locator, name: string): Promise<Point> =>
  middleOf(await boxOf(header.getByText(name, {exact: true})));

export const dragSortTable = (page: Page, holder: Locator | FrameLocator) => {
  const columnHeader = (name: string): Locator => holder.getByRole('columnheader', {name});
  const row = (name: RegExp): Locator => holder.getByRole('row', {name});
  const grip = (row: number): Locator => holder.getByRole('button', {name: `move row ${row}`, exact: true});
  const holdColumn = (column: string): Promise<Hold> =>
    mouseCarry.hold(page, columnHeader(column), 'x', header => pressedOnName(header, column));
  const holdRow = (row: number): Promise<Hold> =>
    mouseCarry.hold(page, grip(row), 'y', async rowGrip => middleOf(await boxOf(rowGrip)));
  const drawnWidth = async (column: string): Promise<number> => {
    await siteFrame(page).hydrated();
    return (await boxOf(columnHeader(column))).width;
  };
  return {
    ...resizeHandles(page, holder),
    columnHeader,
    fingerDragColumn: async (name: string, {by}: {by: number}): Promise<void> => {
      const devtools = await page.context().newCDPSession(page);
      await columnHeader(name).scrollIntoViewIfNeeded();
      const pressed = await pressedOnName(columnHeader(name), name);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number): Promise<unknown> =>
        devtools.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y: pressed.y}]});
      await touch('touchStart', pressed.x);
      for (let step = 1; step <= 20; step++) {
        await touch('touchMove', pressed.x + by * step / 20);
      }
      await touch('touchEnd', pressed.x + by);
    },
    sortToggle: (name: string): Locator => holder.getByRole('button', {name: `sort ${name}`}),
    sortMenu: (name: string): Locator => holder.getByLabel(`sort ${name} by`),
    grip,
    bringGripToMiddle: async (row: number): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReadings.centeredInView(grip(row));
    },
    drawnWidth,
    drawnWidths: async (column: string, neighbor: string): Promise<{width: number; neighborWidth: number}> =>
      ({width: await drawnWidth(column), neighborWidth: await drawnWidth(neighbor)}),
    columnOrder: async (): Promise<(string | null)[]> =>
      Promise.all((await holder.getByRole('columnheader').all()).map(header => header.getAttribute('aria-label'))),
    rowOrder: async (): Promise<string[]> =>
      Promise.all((await holder.getByRole('rowheader').all()).map(async cell =>
        await cell.getAttribute('aria-label') ?? (await cell.textContent() ?? '').trim())),
    holdColumn,
    holdRow,
    selectedText: (): Promise<string> => dragReadings.selectedText(holder.getByRole('table')),
    reading: async (): Promise<string[]> => (await holder.getByRole('table').ariaSnapshot()).split('\n')
      .map(line => line.trim())
      .filter(line => /^- (table|caption|columnheader|rowheader|img)\b/.test(line)),
    row,
    moveColumnByKey: async (column: string, key: string): Promise<void> => {
      await siteFrame(page).hydrated();
      await columnHeader(column).focus();
      await page.keyboard.press(key);
    },
    moveRowByKey: async (row: number, key: string): Promise<void> => {
      await siteFrame(page).hydrated();
      await grip(row).focus();
      await page.keyboard.press(key);
    },
    dragColumnPast: async (column: string, past: string): Promise<void> => {
      await columnHeader(column).scrollIntoViewIfNeeded();
      const from = await boxOf(columnHeader(column));
      const to = await boxOf(columnHeader(past));
      const start = await pressedOnName(columnHeader(column), column);
      await mouseCarry.drag(page, start, {...start, x: to.x + to.width * (to.x < from.x ? 0.2 : 0.8)});
    },
    // scrolling the grip itself into view would scroll the cell that clips it, and uncover the side pressed here
    dragRowPastByFarSide: async (row: number, past: RegExp): Promise<void> => {
      await holder.getByRole('rowheader').nth(row - 1).scrollIntoViewIfNeeded();
      const pressed = farSideOf(await boxOf(grip(row)));
      const pastRow = await boxOf(holder.getByRole('row', {name: past}));
      await mouseCarry.drag(page, pressed, {...pressed, y: pastRow.y + pastRow.height * 0.8});
    },
    listenToMoveReport: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReadings.moveReport.listenTo(holder.getByRole('status', {name: 'move report'}));
    },
    saidMoveReports: (): Promise<unknown[]> =>
      dragReadings.moveReport.said(holder.getByRole('status', {name: 'move report'})),
    opensSortMenu: async (column: string): Promise<void> => {
      await holder.getByRole('button', {name: `sort ${column}`}).click();
      const menu = holder.getByLabel(`sort ${column} by`);
      await waitUntilSteady(page, async () => (await boxOf(menu, 'no sort menu opened')).y);
    },
    sortMenuChoice: (column: string, direction: string): Locator =>
      holder.getByLabel(`sort ${column} by`).getByRole('button', {name: direction}),
    sortBy: async (column: string, direction: string): Promise<void> => {
      await siteFrame(page).hydrated();
      await holder.getByRole('button', {name: `sort ${column}`}).click();
      await holder.getByRole('button', {name: direction}).click();
    }
  };
};

import type {FrameLocator, Locator, Page} from '@playwright/test';
import {siteFrame} from './site';
import {type Box, boxOf} from './box';
import {dragReads} from './drag-reads';
import {scrolling} from './scrolling';

type Point = {x: number; y: number};

const centerOf = ({x, y, width, height}: Box): Point => ({x: x + width / 2, y: y + height / 2});

const farSideOf = ({x, y, width, height}: Box): Point => ({x: x + width - 2, y: y + height / 2});

const carry = async (page: Page, start: Point, to: Point): Promise<void> => {
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (let step = 1; step <= 16; step++) {
    await page.mouse.move(start.x + (to.x - start.x) * (step / 16), start.y + (to.y - start.y) * (step / 16));
  }
};

export type Hold = {
  readonly carryTo: (to: Locator) => Promise<void>;
  readonly carryHome: () => Promise<void>;
  readonly drop: () => Promise<void>;
  readonly letGoOutsideThePage: () => Promise<void>;
};

const held = async (page: Page, grip: Locator, along: 'x' | 'y', pressedAt: (grip: Locator) => Promise<Point>): Promise<Hold> => {
  await siteFrame(page).hydrated();
  await dragReads.centeredInView(grip);
  const home = await pressedAt(grip);
  let at = home;
  const moveTo = async (to: Point): Promise<void> => {
    for (let step = 1; step <= 16; step++) {
      await page.mouse.move(at.x + (to.x - at.x) * (step / 16), at.y + (to.y - at.y) * (step / 16));
    }
    at = to;
  };
  await page.mouse.move(home.x, home.y);
  await page.mouse.down();
  return {
    carryTo: async to => {
      const box = await boxOf(to);
      const into = (start: number, length: number, from: number): number => start + length * (start < from ? 0.2 : 0.8);
      await moveTo(along === 'x' ? {x: into(box.x, box.width, home.x), y: home.y} : {x: home.x, y: into(box.y, box.height, home.y)});
    },
    carryHome: () => moveTo(home),
    drop: () => page.mouse.up(),
    letGoOutsideThePage: async () => {
      const devtools = await page.context().newCDPSession(page);
      await devtools.send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: at.x, y: at.y, button: 'none', buttons: 0});
    }
  };
};

const dragTo = async (page: Page, start: Point, x: number, y: number): Promise<void> => {
  await siteFrame(page).hydrated();
  await carry(page, start, {x, y});
  await page.mouse.up();
};

export type FingerPress = 'name' | 'middle';

const pressedOn = async (header: Locator, name: string, where: FingerPress): Promise<Point> =>
  centerOf(await boxOf(where === 'middle' ? header : header.getByText(name, {exact: true})));

export const dragSortTable = (page: Page, holder: Locator | FrameLocator) => {
  const columnHeader = (name: string): Locator => holder.getByRole('columnheader', {name});
  const row = (name: RegExp): Locator => holder.getByRole('row', {name});
  const grip = (row: number): Locator => holder.getByRole('button', {name: `move row ${row}`, exact: true});
  const holdColumn = (column: string): Promise<Hold> =>
    held(page, columnHeader(column), 'x', header => pressedOn(header, column, 'name'));
  const holdRow = (row: number): Promise<Hold> =>
    held(page, grip(row), 'y', async rowGrip => centerOf(await boxOf(rowGrip)));
  const resizeHandle = (name: string): Locator => holder.getByRole('button', {name: new RegExp(`^resize ${name}`)});
  const drawnWidth = async (column: string): Promise<number> => {
    await siteFrame(page).hydrated();
    return (await boxOf(columnHeader(column))).width;
  };
  const centerOfHandle = async (name: string): Promise<Point> => {
    await siteFrame(page).hydrated();
    await resizeHandle(name).scrollIntoViewIfNeeded();
    return centerOf(await boxOf(resizeHandle(name)));
  };

  const rowCarriedPast = async (row: number, past: RegExp, pressedAt: (grip: Box) => Point): Promise<void> => {
    const pressed = pressedAt(await boxOf(grip(row)));
    const pastRow = await boxOf(holder.getByRole('row', {name: past}));
    await dragTo(page, pressed, pressed.x, pastRow.y + pastRow.height * 0.8);
  };

  const arrowed = async (name: string, arrow: 'ArrowLeft' | 'ArrowRight', presses: number): Promise<void> => {
    await siteFrame(page).hydrated();
    await resizeHandle(name).focus();
    for (let press = 0; press < presses; press++) {
      await page.keyboard.press(arrow);
    }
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
    columnHeader,
    fingerDragColumn: async (name: string, {by, from}: {by: number; from: FingerPress}): Promise<void> => {
      const devtools = await page.context().newCDPSession(page);
      await columnHeader(name).scrollIntoViewIfNeeded();
      const pressed = await pressedOn(columnHeader(name), name, from);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number): Promise<unknown> =>
        devtools.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y: pressed.y}]});
      await touch('touchStart', pressed.x);
      for (let step = 1; step <= 20; step++) {
        await touch('touchMove', pressed.x + by * step / 20);
      }
      await touch('touchEnd', pressed.x + by);
    },
    sortToggles: holder.getByRole('button', {name: /^sort /}),
    sortToggle: (name: string): Locator => holder.getByRole('button', {name: `sort ${name}`}),
    sortMenu: (name: string): Locator => holder.getByLabel(`sort ${name} by`),
    pressBesideEdgeAndDrag: async (name: string, {besideBy, by}: {besideBy: number; by: number}): Promise<void> => {
      const handle = resizeHandle(name);
      await handle.scrollIntoViewIfNeeded();
      const edge = await boxOf(handle);
      const from = {...edge, x: edge.x - besideBy};
      await dragTo(page, centerOf(from), from.x + from.width / 2 + by, from.y + from.height / 2);
    },
    dragEdge: async (name: string, {by, moves}: {by: number; moves: number}): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReads.centeredInView(resizeHandle(name));
      const middle = centerOf(await boxOf(resizeHandle(name)));
      const screenWidth = page.viewportSize()?.width ?? Infinity;
      const released = Math.min(Math.max(middle.x + by, 1), screenWidth - 1);
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down();
      await page.mouse.move(released, middle.y, {steps: moves});
      await page.mouse.up();
    },
    grip,
    bringGripToTheMiddle: async (row: number): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReads.centeredInView(grip(row));
    },
    resizeHandles: holder.getByRole('button', {name: /^resize /}),
    resizeHandle,
    focusHandle: async (name: string): Promise<void> => {
      await siteFrame(page).hydrated();
      await resizeHandle(name).focus();
    },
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
    narrowByKeys: (name: string, presses: number): Promise<void> => arrowed(name, 'ArrowLeft', presses),
    widenByKeys: (name: string, presses: number): Promise<void> => arrowed(name, 'ArrowRight', presses),
    drawnWidth,
    drawnWidths: async (column: string, neighbor: string): Promise<{width: number; neighborWidth: number}> =>
      ({width: await drawnWidth(column), neighborWidth: await drawnWidth(neighbor)}),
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
      const edge = {...box, x: box.x + box.width - 1, width: 0};
      await dragTo(page, centerOf(edge), edge.x + by, edge.y + edge.height / 2);
    },
    columnOrder: async (): Promise<(string | null)[]> =>
      Promise.all((await holder.getByRole('columnheader').all()).map(header => header.getAttribute('aria-label'))),
    rowOrder: async (): Promise<string[]> =>
      Promise.all((await holder.getByRole('rowheader').all()).map(async cell =>
        await cell.getAttribute('aria-label') ?? (await cell.textContent() ?? '').trim())),
    holdColumn,
    holdRow,
    pressColumn: async (column: string): Promise<void> => (await holdColumn(column)).drop(),
    pressRow: async (row: number): Promise<void> => (await holdRow(row)).drop(),
    selectedText: (): Promise<string> => dragReads.selectedText(holder.getByRole('table')),
    reading: async (): Promise<string[]> => (await holder.getByRole('table').ariaSnapshot()).split('\n')
      .map(line => line.trim())
      .filter(line => /^- (table|caption|columnheader|rowheader|img)\b/.test(line)),
    row,
    gripIn: (name: RegExp, place: number): Locator =>
      row(name).getByRole('button', {name: `move row ${place}`, exact: true}),
    tradesIn: (name: RegExp): Promise<string | null> => row(name).getByRole('cell').first().textContent(),
    columnControls: (): Locator => row(/^lookback/).getByRole('button', {name: /^(sort|resize) /}),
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
      const start = await pressedOn(columnHeader(column), column, 'name');
      await dragTo(page, start, to.x + to.width * (to.x < from.x ? 0.2 : 0.8), start.y);
    },
    dragRowPast: async (row: number, past: RegExp): Promise<void> => {
      await holder.getByRole('row', {name: past}).scrollIntoViewIfNeeded();
      await grip(row).scrollIntoViewIfNeeded();
      await rowCarriedPast(row, past, centerOf);
    },
    // scrolling the grip itself into view would scroll the cell that clips it, and uncover the side pressed here
    dragRowPastByTheGripsFarSide: async (row: number, past: RegExp): Promise<void> => {
      await holder.getByRole('rowheader').nth(row - 1).scrollIntoViewIfNeeded();
      await rowCarriedPast(row, past, farSideOf);
    },
    moveReport: (): Locator => holder.getByRole('status', {name: 'move report'}),
    listenToTheMoveReport: async (): Promise<void> => {
      await siteFrame(page).hydrated();
      await dragReads.moveReport.listenTo(holder.getByRole('status', {name: 'move report'}));
    },
    whatTheMoveReportSaid: (): Promise<unknown[]> =>
      dragReads.moveReport.whatWasSaid(holder.getByRole('status', {name: 'move report'})),
    opensTheSortMenu: async (column: string): Promise<void> => {
      await holder.getByRole('button', {name: `sort ${column}`}).click();
      const menu = holder.getByLabel(`sort ${column} by`);
      await scrolling.comesToRest(page, async () => (await boxOf(menu, 'no sort menu opened')).y);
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

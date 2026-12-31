import {maybe, Maybe, nothing} from '@ryandur/sand';
import {PixelSizes, survey} from './survey';
import {ModifierKeys, modifierKeys} from '@components/modifierKeys';

type ArrowKey = ModifierKeys & {
  key: string;
  preventDefault: () => void;
};

type ArrowListener = (event: ArrowKey) => void;
type ColumnNudge = {to: number; widths: PixelSizes};
type RowNudge = {to: number; heights: PixelSizes};

type Steps = Readonly<Record<string, 1 | -1>>;

type Arrows = {
  columnSteps: Steps;
  rowSteps: Steps;
  column: (
    held: string, order: () => readonly string[], widths: () => PixelSizes, arrange: (nudge: ColumnNudge) => void
  ) => ArrowListener;
  row: (
    held: string, standing: () => readonly string[], heights: () => PixelSizes, arrange: (nudge: RowNudge) => void
  ) => ArrowListener;
};

const columnSteps: Steps = {ArrowRight: 1, ArrowLeft: -1};

const rowSteps: Steps = {ArrowDown: 1, ArrowUp: -1};

const stepOf = (steps: Steps, event: ArrowKey): Maybe<1 | -1> =>
  modifierKeys.isBrowserShortcut(event) ? nothing() : maybe(steps[event.key]);

const nudgedColumn = (order: readonly string[], held: string, toward: number): {from: number; to: number} => {
  const from = order.indexOf(held);
  return {from, to: survey.interior(from + toward, order.length)};
};

const nudgedRow = (seats: readonly string[], held: string, toward: number): {from: number; to: number} => {
  const from = seats.indexOf(held);
  return {from, to: Math.min(Math.max(from + toward, 0), seats.length - 1)};
};

const column: Arrows['column'] = (held, order, widths, arrange) => event => {
  stepOf(columnSteps, event).map(toward => {
    event.preventDefault();
    const columns = order();
    if (survey.anchored(columns.indexOf(held), columns.length)) {
      return;
    }
    const {from, to} = nudgedColumn(columns, held, toward);
    if (to !== from) {
      arrange({to, widths: widths()});
    }
  });
};

const row: Arrows['row'] = (held, standing, heights, arrange) => event => {
  stepOf(rowSteps, event).map(toward => {
    event.preventDefault();
    const {from, to} = nudgedRow(standing(), held, toward);
    if (to !== from) {
      arrange({to, heights: heights()});
    }
  });
};

export const arrows: Arrows = {columnSteps, rowSteps, column, row};
